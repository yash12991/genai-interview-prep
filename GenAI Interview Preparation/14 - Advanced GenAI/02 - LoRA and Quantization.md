# LoRA and Quantization

![LoRA, QLoRA & Quantization: Memory-Efficient LLMs](./lora-quantization-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **LoRA** freezes the pretrained weights $W$ and trains two tiny low-rank matrices $B \cdot A$ ($r \ll d$). **Quantization** reduces weight precision (e.g., FP16 → INT4), cutting VRAM up to $4\times$. **QLoRA** combines both so you can fine-tune large LLMs on a single consumer GPU.

---

## Part 1: Theory & Math

### 1. How LoRA (Low-Rank Adaptation) Works
Instead of updating a huge weight matrix $W \in \mathbb{R}^{d \times k}$, LoRA freezes $W$ and learns a low-rank update:

$$h = Wx + \frac{\alpha}{r} BAx$$

where $A \in \mathbb{R}^{r \times d}$, $B \in \mathbb{R}^{k \times r}$, and rank $r \ll \min(d, k)$ (e.g., $r = 8$ or $16$).
- $B$ is initialized to $0$ so training starts identically to the pretrained model.
- **Zero Inference Overhead:** After training, you can merge $W_{\text{new}} = W + \frac{\alpha}{r}BA$ into a single matrix!
- **Multi-Tenant Serving:** Keep one shared frozen base model in VRAM and hot-swap tiny MB-sized LoRA adapters per customer/task.

### 2. Quantization (FP32 → BF16 → INT8 → INT4)

| Precision | Bytes / Param | 7B Model Weights VRAM | Typical Use |
| --- | --- | --- | --- |
| **FP32** | 4 bytes | ~28 GB | Reference / master weights |
| **FP16 / BF16** | 2 bytes | ~14 GB | Standard training & inference |
| **INT8** | 1 byte | ~7 GB | Memory-saving inference |
| **INT4 / NF4** | 0.5 bytes | ~3.5 GB | QLoRA fine-tuning, edge/local inference (AWQ, GPTQ, GGUF) |

### 3. What Makes QLoRA Special?
1. **4-bit NormalFloat (NF4):** Information-theoretically optimal 4-bit data type for normally distributed neural weights.
2. **Double Quantization:** Quantizes the quantization constants themselves to save ~0.37 bits/param.
3. **Paged Optimizers:** Offloads optimizer spikes to CPU RAM during long sequences to avoid CUDA OOM.

---

## Part 2: Practical Coding & Implementation

### QLoRA Configuration with `bitsandbytes` + `peft` (Python)

```python
import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training

model_id = "meta-llama/Llama-3.1-8B-Instruct"

# 1. 4-bit NF4 Quantization Config (QLoRA)
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_use_double_quant=True,
    bnb_4bit_compute_dtype=torch.bfloat16,
)

# 2. Load quantized base model
model = AutoModelForCausalLM.from_pretrained(
    model_id,
    quantization_config=bnb_config,
    device_map="auto",
)
model = prepare_model_for_kbit_training(model)

# 3. Attach LoRA Adapters
lora_config = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj"],
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
)

peft_model = get_peft_model(model, lora_config)
peft_model.print_trainable_parameters()
# Example output: trainable params: ~13.6M || all params: ~8.04B || trainable%: ~0.17%
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why does LoRA add zero latency at inference time?**
> Because $W$ and $\frac{\alpha}{r}BA$ are linear transformations of the same input $x$, so after training you can pre-compute $W_{\text{merged}} = W + \frac{\alpha}{r}BA$ and run a single matrix multiply.

**Q2. What is the role of `r` and `lora_alpha` in LoRA?**
> `r` is the rank (capacity/size of the adapter matrices $A$ and $B$). `lora_alpha` scales the adapter's contribution via $\alpha / r$.

**Q3. How does QLoRA differ from LoRA?**
> LoRA loads the frozen base model in 16-bit (FP16/BF16), whereas QLoRA quantizes the frozen base model to 4-bit NF4 (with double quantization and paged optimizers) while training LoRA adapters in BF16.

<details>
<summary>Quick Quiz 1: Roughly how much VRAM do the weights of a 7B model need in 4-bit quantization?</summary>
About 3.5 GB (0.5 bytes per parameter × 7 billion).
</details>

<details>
<summary>Quick Quiz 2: Why is matrix B initialized to zeros in LoRA?</summary>
So ΔW = B·A = 0 at step 0, ensuring training starts from the exact pretrained model behavior.
</details>
