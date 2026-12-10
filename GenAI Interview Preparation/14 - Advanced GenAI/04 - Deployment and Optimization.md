# Deployment and Optimization

![LLM Deployment & Inference Optimization](./deployment-optimization-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Production LLM deployment balances **latency (TTFT, TPOT)**, **throughput (tokens/sec)**, **VRAM/compute cost**, and **reliability**. Optimizing requires understanding **Prefill vs Decode**, **KV Cache / PagedAttention**, **Continuous Batching**, **Quantization**, and **Caching/Routing**.

---

## Part 1: Theory & Architecture

### 1. Prefill vs Decode (The Two Phases of Inference)

| Phase | What Happens | Bottleneck | Key Metric |
| --- | --- | --- | --- |
| **Prefill** | Processes all input prompt tokens in parallel & fills KV cache | **Compute-bound** (GPU FLOPs) | **TTFT** (Time to First Token) |
| **Decode** | Generates 1 output token at a time autoregressively | **Memory-bandwidth bound** (reading weights + KV cache) | **TPOT** (Time per Output Token) |

### 2. Core Serving Engine Optimizations (vLLM / TGI / TensorRT-LLM)
- **KV Cache:** Caches Key/Value tensors of previous tokens so they aren't recomputed on every generated token.
- **PagedAttention (vLLM):** Stores KV cache in non-contiguous fixed-size memory blocks (like OS virtual memory paging), eliminating fragmentation and boosting batch size.
- **Continuous Batching:** Inserts new requests and evicts finished requests at the *token-iteration* level instead of waiting for the longest sequence in a static batch.
- **Speculative Decoding:** A small fast **draft model** proposes $k$ tokens; the large **target model** verifies them in one parallel forward pass (exact same output distribution, up to $2\text{–}3\times$ faster!).
- **Quantization (FP8 / AWQ / GPTQ):** Shrinks weights and memory traffic for faster decode and lower GPU count.

### 3. Application-Level Optimizations
1. **Prompt Prefix Caching:** Reuse KV cache across requests sharing the same long system prompt / RAG instructions.
2. **Semantic Caching (Redis / Vector Cache):** Return cached responses for semantically identical frequent queries.
3. **Model Routing:** Route simple classification/FAQ queries to small fast models (`mini`/`flash`/`8B`) and complex reasoning to frontier models.
4. **Resilience:** SSE streaming, async concurrency, timeouts, retries with jitter, and fallback providers.

---

## Part 2: Practical Coding & Implementation

### Serving with `vLLM` + OpenAI-Compatible Client with Fallback & Streaming (Python)

```bash
# Start high-throughput vLLM server (PagedAttention + Continuous Batching)
vllm serve meta-llama/Llama-3.1-8B-Instruct \
  --quantization awq \
  --max-model-len 8192 \
  --gpu-memory-utilization 0.90
```

```python
import time
from openai import OpenAI, APITimeoutError, RateLimitError

primary_client = OpenAI(base_url="http://localhost:8000/v1", api_key="local", timeout=15.0)
fallback_client = OpenAI(timeout=20.0)  # Cloud fallback

def generate_with_fallback(prompt: str) -> str:
    models = [
        (primary_client, "meta-llama/Llama-3.1-8B-Instruct"),
        (fallback_client, "gpt-4.1-mini"),
    ]
    for client, model in models:
        for attempt in range(2):
            try:
                resp = client.chat.completions.create(
                    model=model,
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=512,
                )
                return resp.choices[0].message.content or ""
            except (APITimeoutError, RateLimitError):
                time.sleep(0.5 * (attempt + 1))
    raise RuntimeError("All LLM providers failed.")
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why is LLM decoding memory-bandwidth bound rather than compute-bound?**
> During decode, the GPU generates only one token per step, which requires loading the entire model weights and KV cache from HBM memory for very little arithmetic per byte loaded.

**Q2. How does PagedAttention in vLLM improve throughput?**
> Traditional KV caching pre-allocates contiguous memory per request, wasting up to 60–80% of VRAM on fragmentation. PagedAttention allocates KV cache in small non-contiguous pages, allowing much larger batch sizes.

**Q3. What is Continuous Batching?**
> Instead of waiting for every request in a static batch to finish before starting new ones, continuous batching swaps completed sequences out and new sequences in at every generation step.

**Q4. Does Speculative Decoding change the output quality?**
> No — the large target model verifies the draft tokens using rejection sampling, preserving the exact target probability distribution while speeding up generation.

<details>
<summary>Quick Quiz 1: Which phase determines Time to First Token (TTFT)?</summary>
The Prefill phase.
</details>

<details>
<summary>Quick Quiz 2: What does vLLM's PagedAttention optimize?</summary>
KV cache memory allocation and fragmentation, enabling higher concurrency and throughput.
</details>
