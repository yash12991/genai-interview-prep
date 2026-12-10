# Fine-Tuning LLMs

![Fine-Tuning LLMs: SFT, DPO, RLHF & RAG vs Fine-Tuning](./fine-tuning-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **Fine-Tuning** adapts a pretrained model's weights on curated task data to teach **behavior, tone, domain terminology, or strict output format**—whereas **RAG** supplies **dynamic, citable external knowledge** at inference time.

---

## Part 1: Theory & Architecture

### 1. When to Use Prompting vs RAG vs Fine-Tuning

| Approach | Best For | Limitations |
| --- | --- | --- |
| **Prompt Engineering** | Rapid prototyping, general tasks | Token overhead, inconsistent on niche formats |
| **RAG** | Changing facts, private docs, citations, tenant ACLs | Retrieval latency; doesn't change model style deeply |
| **Fine-Tuning** | Consistent tone/format, domain jargon, distilling a 70B model into an 8B model | Needs curated data, GPU compute; poor for rapidly changing facts |

> [!TIP]
> **Interview Rule:** Never fine-tune to inject frequently changing facts (like today's doctor schedule)—use **RAG** or **Tool Calling** for facts, and **Fine-Tuning** for *how* the model behaves.

### 2. Full Fine-Tuning vs PEFT
- **Full Fine-Tuning:** Updates 100% of model weights. Requires massive GPU VRAM (model + gradients + optimizer states) and risks **catastrophic forgetting**.
- **PEFT (Parameter-Efficient Fine-Tuning, e.g., LoRA):** Freezes base weights and trains tiny low-rank adapter matrices (<1% of parameters).

### 3. SFT vs RLHF vs DPO

| Stage | Data Format | How It Works |
| --- | --- | --- |
| **SFT (Supervised Fine-Tuning)** | `(prompt, ideal_response)` | Standard next-token cross-entropy loss on curated examples |
| **RLHF (PPO)** | `(prompt, chosen, rejected)` | Trains a separate Reward Model, then optimizes policy with PPO |
| **DPO (Direct Preference Optimization)** | `(prompt, chosen, rejected)` | Directly increases probability of `chosen` over `rejected` without a separate reward model (simpler, more stable) |

---

## Part 2: Practical Coding & Implementation

### Preparing an SFT Dataset & Training with Hugging Face `TRL` (`SFTTrainer`)

```python
from datasets import Dataset
from transformers import AutoTokenizer, AutoModelForCausalLM
from trl import SFTConfig, SFTTrainer

# 1. Curated chat/instruction dataset
samples = [
    {
        "messages": [
            {"role": "system", "content": "You are a concise hospital triage assistant."},
            {"role": "user", "content": "Which department handles chest pain?"},
            {"role": "assistant", "content": "Cardiology handles heart and chest-related consultations."},
        ]
    },
]
dataset = Dataset.from_list(samples)

# 2. Load base model & tokenizer (example: small instruct/base model)
model_id = "Qwen/Qwen2.5-1.5B-Instruct"
tokenizer = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForCausalLM.from_pretrained(model_id)

# 3. Configure & launch SFTTrainer
training_args = SFTConfig(
    output_dir="./sft-hospital-model",
    per_device_train_batch_size=2,
    num_train_epochs=3,
    learning_rate=2e-5,
    logging_steps=10,
)

trainer = SFTTrainer(
    model=model,
    args=training_args,
    train_dataset=dataset,
    processing_class=tokenizer,
)
# trainer.train()
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. When should you choose RAG over Fine-Tuning?**
> Choose RAG when knowledge changes frequently, requires source citations, or needs per-user/per-tenant access control. Choose Fine-Tuning when you want to change the model's style, output structure, domain reasoning, or distill a large model into a faster smaller one.

**Q2. What is catastrophic forgetting?**
> When fine-tuning on a narrow dataset causes the model to overwrite weights and lose general capabilities learned during pretraining. Mitigated with lower learning rates, replay/mixed datasets, or LoRA/PEFT.

**Q3. Why is DPO often preferred over RLHF (PPO)?**
> DPO optimizes directly on preference pairs `(chosen, rejected)` using a closed-form objective, avoiding the complexity and instability of training and tuning a separate Reward Model + PPO loop.

<details>
<summary>Quick Quiz 1: Which method updates &lt;1% of weights while freezing the base model?</summary>
PEFT (Parameter-Efficient Fine-Tuning), such as LoRA.
</details>

<details>
<summary>Quick Quiz 2: Does DPO require training a separate Reward Model?</summary>
No — DPO optimizes directly on chosen vs rejected preference pairs.
</details>
