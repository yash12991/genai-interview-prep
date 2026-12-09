# Pretraining and Fine-tuning

![Pretraining vs Fine-Tuning & When to Use RAG](./pretraining-vs-finetuning-diagram.svg)

> **Core Idea:** An LLM is not born knowing language. It learns general language patterns during **Pretraining**, and is later adapted for specific tasks, formats, or domains during **Fine-tuning**.

---

## 1. What is Pretraining?

**Pretraining** is the initial, large-scale training stage where a model learns general language structure and world patterns from a massive, broad dataset.

### Typical Pretraining Data
- Books & academic papers
- Articles & encyclopedias
- Websites
- Programming code
- Diverse text corpora (often trillions of tokens)

### What the Model Learns
- Grammar, syntax, and language structure
- Semantic relationships between words and concepts
- General knowledge patterns
- Programming syntax and logic
- Contextual reasoning patterns

For most modern decoder-only LLMs, pretraining is **self-supervised** using **next-token prediction**—no manual human labeling is required because the next word in the text itself acts as the target label.

---

## 2. What is Fine-tuning?

**Fine-tuning** means taking an already pretrained base model and training it further on a smaller, curated, task- or domain-specific dataset to adapt its behavior, style, or capabilities.

### Example: Hospital AI Assistant
Starting from a general pretrained LLM, we train it further on curated examples of:
- Appointment-related conversations
- Hospital terminology
- Doctor scheduling workflows
- Empathetic patient support responses

> **Important:** Fine-tuning does not automatically guarantee higher factual accuracy—data quality, curation, and training setup matter enormously.

---

## 3. Pretraining vs Fine-tuning (Comparison)

| Feature | Pretraining | Fine-tuning |
| :--- | :--- | :--- |
| **Purpose** | Learn general language patterns | Adapt to a specific task or domain |
| **Dataset** | Massive and broad (trillions of tokens) | Smaller, focused, and curated |
| **Starting Point** | Randomly initialized weights | Already pretrained model |
| **Training Cost** | Very high (GPU/TPU clusters) | Much lower |
| **Output** | General-purpose base model | Task- or domain-adapted model |

---

## 4. Types of Fine-tuning

### A. Full Fine-tuning
- Updates **most or all** existing model parameters.
- Requires substantial GPU memory (VRAM) and compute.
- Best when deep behavioral adaptation is needed and compute budget allows.

### B. PEFT (Parameter-Efficient Fine-Tuning)
- Freezes most of the pretrained model and trains only a **small subset of parameters** or lightweight adapter layers.
- Dramatically reduces GPU memory and training cost.
- **Popular techniques:** **LoRA**, **QLoRA**, Adapters, Prefix tuning.

### C. Instruction Fine-tuning (SFT — Supervised Fine-Tuning)
- Trains the model on `(Instruction, Expected Response)` pairs so it learns to follow user commands rather than just continuing raw text.

```text
Instruction:
Explain what an API is.

Expected response:
An API is an interface that allows different software systems to communicate.
```

### D. Domain-Specific Fine-tuning
- Adapts a model using specialized corpora from fields such as **Healthcare**, **Finance**, **Legal**, or **Software Engineering**.

---

## 5. Fine-tuning vs RAG — Crucial Interview Decision

Suppose you are building a **Hospital AI Assistant** that answers questions about doctors, appointment availability, hospital policies, and consultation fees. Should you **fine-tune** or use **RAG**?

| Aspect | Fine-tuning | RAG (Retrieval-Augmented Generation) |
| :--- | :--- | :--- |
| **Mechanism** | Further trains the model | Retrieves relevant external documents |
| **Model Weights** | Updated | Frozen (not updated) |
| **Best For** | Adapting style, tone, format, or task behavior | Supplying current, private, or verifiable facts |
| **Process Required** | Training pipeline | Indexing + retrieval pipeline |
| **Updating Knowledge** | Requires retraining / new training run | Update document & re-index in vector DB |

### Practical Example
- **Hospital consultation fees change every month:**
  - *Fine-tuning* is poorly suited because you would have to retrain whenever fees change, and LLMs can still hallucinate memorized numbers.
  - *RAG* retrieves the latest fee from the updated document/database and passes it in the prompt context.
- **Hospital needs strict empathetic tone or specialized JSON output format:**
  - *Fine-tuning* excels at teaching consistent style, tone, and structured output behavior.
- **Need both?** Combine **Fine-tuning + RAG** (fine-tune for domain style/format + RAG for live, grounded facts).

---

## 6. Important Interview Questions (with Answers)

1. **What is pretraining?**
   The initial self-supervised training stage where an LLM learns general language patterns, grammar, and knowledge from massive broad datasets (typically via next-token prediction).
2. **What is fine-tuning?**
   Training an already pretrained model further on a smaller, curated dataset to adapt it to a specific task, instruction format, or domain.
3. **What is the difference between pretraining and fine-tuning?**
   Pretraining starts from scratch on massive general data at high cost to build a base model; fine-tuning starts from a pretrained model on focused data at lower cost to specialize it.
4. **What is instruction fine-tuning?**
   Fine-tuning a base model on `(instruction, response)` pairs so it learns to follow user instructions and act as an assistant.
5. **What is PEFT?**
   Parameter-Efficient Fine-Tuning—techniques that freeze most model weights and train only a small number of parameters to save VRAM and compute.
6. **What is LoRA?**
   Low-Rank Adaptation—a popular PEFT method that injects small trainable low-rank matrices into model layers instead of updating all weights.
7. **What is the difference between fine-tuning and RAG?**
   Fine-tuning updates model weights to adapt behavior/style; RAG keeps weights frozen and injects retrieved external context into the prompt at inference time.
8. **When would you choose RAG over fine-tuning?**
   When the application relies on frequently changing, private, or source-cited factual data (e.g., live pricing, company policies, inventory).

---

## 7. Key Takeaway

- **Pretraining** teaches general language patterns.
- **Fine-tuning** adapts a pretrained model's behavior, style, or domain capability.
- **RAG** supplies fresh, external factual knowledge without retraining the model.

---

## 8. Self-Check Quiz

1. **What is pretraining?**
   - **Answer:** Initial training on large and broad datasets
2. **What happens during fine-tuning?**
   - **Answer:** The model is trained further on focused data
3. **Which technique is used for parameter-efficient fine-tuning?**
   - **Answer:** LoRA
4. **A hospital changes its consultation fees every month. Which approach is generally more suitable for providing updated fees?**
   - **Answer:** RAG with updated information
