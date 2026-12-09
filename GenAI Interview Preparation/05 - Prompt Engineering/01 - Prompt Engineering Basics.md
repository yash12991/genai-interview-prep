# Prompt Engineering Basics

![Prompt Engineering Basics: Anatomy, Roles & Approaches](./prompt-engineering-basics-diagram.svg)

> **Core Idea:** **Prompt Engineering** is the practice of designing and structuring instructions sent to an LLM so it produces accurate, consistent, and well-formatted outputs—**without retraining or modifying model weights**.

---

## 1. What is Prompt Engineering?

A **prompt** is the input or instruction passed to an LLM. Prompt engineering structures that input clearly so the model knows *what* to do, *how* to behave, and *what format* to return.

### Bad vs Better Prompt

- **Bad Prompt:**
  ```text
  Tell me about RAG.
  ```
- **Better Prompt:**
  ```text
  Explain Retrieval-Augmented Generation (RAG).

  Cover:
  1. What RAG is
  2. How it works
  3. Its architecture
  4. Real-world applications

  Use simple English and provide a practical example.
  ```

---

## 2. Why Prompt Engineering Matters

Poor prompts cause vague, off-topic, verbose, or broken-format outputs. Good prompts improve:
- **Relevance** & **Clarity**
- **Consistency** across runs
- **Output structure** (e.g., valid JSON, bullet lists)
- **Task completion**

> **Important:** Prompt engineering changes the **input instructions** at inference time—it never updates the model's learned parameters.

---

## 3. Anatomy of a Good Prompt (5 Components)

Not every prompt needs all five, but structured prompts commonly use:

1. **Role:** Who should the AI act as? *(e.g., "You are a hospital support assistant.")*
2. **Task:** What should it do? *(e.g., "Answer patient questions about hospital services.")*
3. **Context:** Background information needed *(e.g., supplied policies or retrieved RAG chunks)*
4. **Constraints:** Rules and boundaries *(e.g., "Do not invent availability; say if info is missing.")*
5. **Output Format:** Expected structure *(e.g., "Short, clear bullet points" or JSON)*

### Example: Hospital AI Assistant Prompt

```text
ROLE:
You are a hospital support assistant.

TASK:
Answer patient questions about hospital services.

CONTEXT:
The hospital provides appointments, doctor consultations, and diagnostic services.

CONSTRAINTS:
- Use only the supplied hospital information.
- Do not invent doctor availability.
- If information is missing, say so.
- Do not provide medical diagnoses.

OUTPUT FORMAT:
Give a short, clear answer in simple English.
```

---

## 4. Common Prompting Techniques

| Technique | Meaning |
| :--- | :--- |
| **Zero-shot prompting** | Ask directly with no examples |
| **One-shot prompting** | Provide 1 example to demonstrate the pattern |
| **Few-shot prompting** | Provide multiple examples to guide style/format |
| **Role prompting** | Assign a persona or expertise role |
| **Chain-of-Thought (CoT)** | Guide step-by-step reasoning before final answer |
| **Structured prompting** | Explicitly define sections, constraints, and schema |
| **Prompt chaining** | Break a complex task into sequential prompts where step 1's output feeds step 2 |

> **Distinction:** **Prompt chaining** is not just writing one giant prompt—it splits a workflow into multiple focused LLM calls connected in sequence.

---

## 5. System Prompt vs User Prompt

| Aspect | System Prompt | User Prompt |
| :--- | :--- | :--- |
| **Purpose** | Defines overall persona, rules, and constraints | Contains the immediate user request |
| **Configured by** | Application developer | End user |
| **Scope** | Usually persists across conversation turns | Changes with each request |

```text
SYSTEM: You are a helpful programming tutor. Always explain code in simple English.
USER:   Explain binary search in C++.
```

*(Note: Modern APIs may also support `developer` messages and tool roles in their instruction hierarchy.)*

---

## 6. Prompt Engineering vs Fine-Tuning vs RAG

| Dimension | Prompt Engineering | Fine-Tuning | RAG |
| :--- | :--- | :--- | :--- |
| **What it changes** | Input instructions | Model weights (full or PEFT) | External context injected into prompt |
| **Weight updates?** | No | Yes | No |
| **Best for** | Controlling tone, format, rules | Adapting style or specialized task behavior | Supplying live, private, or changing facts |
| **Setup cost** | Fastest to iterate | Requires training data & compute | Requires chunking, embeddings & vector DB |

All three can be combined in production (e.g., system prompt rules + RAG facts + fine-tuned domain model).

---

## 7. Common Prompting Mistakes

1. Giving vague, underspecified instructions
2. Providing insufficient or noisy context
3. Mixing unrelated tasks into one prompt
4. Forgetting to specify the output format
5. Writing contradictory constraints
6. Assuming the LLM knows private or post-cutoff facts
7. Trusting outputs without backend validation

---

## 8. Important Interview Questions (with Answers)

1. **What is prompt engineering?**
   Designing and structuring input instructions to guide an LLM toward accurate, consistent, and well-formatted outputs.
2. **Does prompt engineering update model weights?**
   No. It only shapes the prompt context at inference time.
3. **What are the components of a good prompt?**
   Role, Task, Context, Constraints, and Output Format.
4. **What is the difference between system and user prompts?**
   System prompts set app-level rules, persona, and constraints; user prompts carry the user's immediate request.
5. **Can prompt engineering eliminate hallucinations?**
   No. It helps reduce them (e.g., via abstention instructions), but RAG, grounding, tools, and backend validation are still needed.
6. **What is prompt chaining?**
   Breaking a multi-step task into a sequence of prompts where one step's output becomes the next step's input.

---

## 9. Key Takeaway

**Prompt Engineering** structures **Role, Task, Context, Constraints, and Output Format** to control LLM behavior at inference time—and works best alongside **RAG** and **backend validation**.

---

## 10. Self-Check Quiz

1. **What does prompt engineering primarily change?**
   - **Answer:** Input instructions (not model weights)
2. **Which component tells the LLM how the output should look?**
   - **Answer:** Output format
3. **Which prompt usually establishes the model's overall behavior?**
   - **Answer:** System prompt
4. **What is prompt chaining?**
   - **Answer:** Connecting multiple prompts into a sequential workflow
