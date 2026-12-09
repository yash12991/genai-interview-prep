# Zero-Shot, One-Shot and Few-Shot Prompting

![Zero-Shot vs One-Shot vs Few-Shot Prompting](./zero-shot-few-shot-diagram.svg)

> **Core Idea:** The difference between zero-shot, one-shot, and few-shot prompting is **how many input–output examples** you include in the prompt to guide the LLM via **in-context learning** (without updating model weights).

---

## 1. Zero-Shot Prompting

Asking an LLM to perform a task with **0 examples**—relying purely on clear instructions and the model's pretrained knowledge.

```text
Classify the following customer feedback as Positive, Negative, or Neutral.

Feedback: "The hospital staff was very helpful."
```
**Output:** `Positive`

**Best for:** Simple classification, summarization, translation, and general Q&A where the expected behavior is obvious.

---

## 2. One-Shot Prompting

Providing **1 example** before the actual task to demonstrate the exact expected pattern or format.

```text
Classify customer feedback as Positive, Negative, or Neutral.

Example:
Feedback: "The service was excellent."
Output: Positive

Now classify:
Feedback: "The waiting time was terrible."
Output:
```
**Output:** `Negative`

---

## 3. Few-Shot Prompting

Providing **multiple examples (2+)** before the actual task so the model learns custom categories, edge cases, or strict formatting patterns.

```text
Classify customer feedback.

Example 1:
Feedback: "Excellent doctor and service."
Output: Positive

Example 2:
Feedback: "Very poor hospital experience."
Output: Negative

Example 3:
Feedback: "The hospital is located in Nashik."
Output: Neutral

Now classify:
Feedback: "The doctor was very friendly."
Output:
```
**Output:** `Positive`

---

## 4. Why Few-Shot Works: In-Context Learning

LLMs detect patterns directly from the examples placed inside the prompt context—a capability called **in-context learning**.

For example, when converting dates into `DD-MM-YYYY`:
- `Input: 01 January 2026` → `Output: 01-01-2026`
- `Input: 15 March 2026` → `Output: 15-03-2026`
- `Input: December 9, 2026` → `Output: 09-12-2026`

> **Crucial Interview Point:** Few-shot prompting does **not** train the model or update its weights. The examples are simply part of the inference-time prompt.

---

## 5. Comparison Table

| Feature | Zero-Shot | One-Shot | Few-Shot |
| :--- | :--- | :--- | :--- |
| **Examples** | `0` | `1` | `2+` (multiple) |
| **Prompt Structure** | `Instruction → Task` | `Instruction → 1 Example → Task` | `Instruction → Examples → Task` |
| **Token Usage / Cost** | Lowest | Medium | Highest |
| **Pattern Guidance** | Instruction only | Single demonstration | Multiple demonstrations & edge cases |
| **Best For** | Clear, general tasks | Showing a specific format | Custom labels, strict formatting, tricky patterns |

*(Note: Few-shot is not automatically better—poor or contradictory examples can degrade accuracy and waste tokens.)*

---

## 6. Practical Example: Hospital Intent Router

In production, you can combine **few-shot prompting** with **structured outputs** to route patient messages reliably:

```text
Classify messages into: Appointment, Doctor Availability, Payment, or General Enquiry.

Message: "I need to book a doctor." -> Appointment
Message: "Is Dr. Sharma available today?" -> Doctor Availability
Message: "I want to know my pending bill." -> Payment
Message: "Where is the hospital located?" -> General Enquiry

Message: "Can I schedule a visit tomorrow?" ->
```
**Output:** `Appointment`

---

## 7. Important Interview Questions (with Answers)

1. **What is zero-shot prompting?**
   Instructing an LLM to perform a task without providing any input–output examples.
2. **What is few-shot prompting?**
   Providing multiple input–output examples inside the prompt so the model follows the demonstrated pattern.
3. **Does few-shot prompting update model weights?**
   No. It operates purely at inference time using the prompt context.
4. **What is in-context learning?**
   An LLM's ability to infer and apply patterns, labels, or formats from examples provided in the current prompt without gradient updates.
5. **When should few-shot prompting be preferred over zero-shot?**
   When the task requires custom classification boundaries, strict output formatting, or handling subtle edge cases.
6. **What are the disadvantages of few-shot prompting?**
   Higher token usage, higher API cost and latency, and sensitivity to noisy or poorly chosen examples.

---

## 8. Key Takeaway

**Zero-shot** relies on instructions alone, **One-shot** gives a single demo, and **Few-shot** uses multiple examples for **in-context learning**—trading higher token cost for stronger pattern consistency.

---

## 9. Self-Check Quiz

1. **How many examples does zero-shot prompting provide?**
   - **Answer:** Zero
2. **What does few-shot prompting demonstrate?**
   - **Answer:** Patterns through examples in the prompt
3. **What is in-context learning?**
   - **Answer:** Using examples in the prompt to guide behavior at inference time without updating weights
4. **What is a disadvantage of few-shot prompting?**
   - **Answer:** It increases token consumption (and cost/latency)
