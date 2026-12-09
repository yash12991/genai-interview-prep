# Hallucinations in LLMs

![LLM Hallucinations: Why They Happen & How to Reduce Them](./hallucinations-diagram.svg)

---

## 1. What is an LLM Hallucination?

A **hallucination** occurs when an LLM generates information that is **incorrect, fabricated, or unsupported**, yet presents it in a confident, convincing manner as if it were factual.

### Example
- **Question:** *"Who invented Python?"*
- **Correct Answer:** Guido van Rossum.
- **Hallucinated Answer:** *"Python was invented by James Gosling in 1995."* (James Gosling created Java, not Python.)

---

## 2. Why Do Hallucinations Happen?

1. **Next-Token Prediction Objective:** LLMs are trained to predict statistically plausible next tokens—not to verify factual truth. When uncertain, they still generate fluent, probable-sounding text.
2. **Missing Information:** If asked about private or unavailable data (e.g., *"What was the exact revenue of ABC Hospital in November 2026?"*), the model may fabricate an answer instead of abstaining.
3. **Outdated Knowledge:** Static training data becomes stale (e.g., old CEOs, changed pricing, deprecated APIs).
4. **Ambiguous Prompts:** Vague questions (e.g., *"Tell me about Java"* — programming language, island, or coffee?) can push the model down the wrong path.
5. **Poor-Quality Training or Retrieved Data:** Noisy, contradictory, or inaccurate source data leads to inaccurate outputs.

---

## 3. Practical Categories of Hallucinations

| Type | Meaning | Example |
| :--- | :--- | :--- |
| **Factual** | Incorrect factual claim | Wrong inventor of Python |
| **Citation** | Fabricated source, URL, or paper | Invented research paper or legal case |
| **Contextual** | Ignores or contradicts supplied context | Gives a different appointment date than the provided record |
| **Numerical** | Fabricated numbers or statistics | Invented hospital consultation fee |
| **Reasoning Error** | Incorrect logical conclusion | Wrong multi-step calculation |

---

## 4. How Can We Reduce Hallucinations?

### A. RAG (Retrieval-Augmented Generation)
Retrieve relevant, up-to-date information from trusted external sources and inject it into the prompt context before generation.
- *Example:* Retrieve Dr. Sharma's current consultation fee from the hospital database instead of letting the model guess.
- *Caveat:* RAG significantly reduces hallucinations, **but does not eliminate them**—retrieved chunks can be irrelevant, outdated, or misinterpreted by the LLM.

### B. Prompt Engineering
Explicitly instruct the model to stay grounded and abstain when unsure:

```text
Answer only using the provided context.
If the answer is not available in the context, say: "I don't have enough information."
Do not invent facts.
```

### C. Grounding
Anchor the model's response to reliable, verifiable sources of truth (company databases, hospital records, verified documents, trusted APIs).

### D. Output Validation
Validate structured LLM outputs in **backend code** before executing any action.

```json
{
  "doctor_id": 101,
  "appointment_date": "2026-12-15",
  "time": "10:30"
}
```
Backend checks before confirming:
- Does `doctor_id: 101` exist?
- Is the date valid?
- Is the doctor available and the slot free?

> **Rule:** Never trust an LLM alone to enforce critical business rules.

### E. Tool Calling
Let the LLM call external tools/APIs for live data or deterministic computations (e.g., weather APIs, database queries, calculators) and then summarize the verified result.

---

## 5. Key Distinctions (RAG vs Grounding vs Validation)

| Concept | Purpose |
| :--- | :--- |
| **RAG** | Retrieves relevant external information |
| **Grounding** | Bases responses on reliable, verified information |
| **Prompt Engineering** | Guides model behavior and abstention rules |
| **Output Validation** | Checks generated output against schemas & business rules |
| **Tool Calling** | Lets the model request external actions or live data |

---

## 6. Real-World Interview Scenario: Hospital AI Chatbot

**Interviewer:** *"You're building a hospital AI chatbot. How would you prevent it from giving incorrect appointment information?"*

**Strong Answer:**
> "I would not rely on the LLM's internal knowledge. I would retrieve doctor availability and fees from the hospital database (RAG/tool calling) and pass that verified data as context. I would instruct the model to abstain if information is missing. For actual appointment booking, I would enforce all availability checks, schemas, and database transactions in deterministic backend APIs—never delegating critical business rules to the LLM."

---

## 7. Important Interview Questions (with Answers)

1. **What is a hallucination in LLMs?**
   When an LLM generates fabricated, factually wrong, or context-unsupported output while presenting it confidently as truth.
2. **Why do LLMs hallucinate?**
   Because they optimize for next-token plausibility rather than truth verification, and may face missing/outdated knowledge, ambiguous prompts, or noisy context.
3. **How does RAG reduce hallucinations?**
   It retrieves relevant, up-to-date facts from trusted external sources and supplies them in the prompt so the model doesn't have to guess from memory.
4. **What is grounding?**
   Connecting and constraining model outputs to reliable, verifiable external sources (databases, verified docs, APIs).
5. **How is grounding different from validation?**
   Grounding supplies trusted source data *before/during* generation; validation checks and enforces schemas/business rules on the output *after* generation.
6. **Can RAG completely eliminate hallucinations?**
   No. Retrieval can miss relevant chunks or fetch noisy data, and the LLM can still misread or ignore the provided context.
7. **How would you prevent hallucinations in a healthcare chatbot?**
   Combine RAG/tool calling against the hospital DB, strict grounding prompts, citation/source checks, and deterministic backend validation for bookings.
8. **Why should backend validation not be delegated to an LLM?**
   LLMs are probabilistic and non-deterministic; critical business invariants (permissions, slot availability, payments, safety) must be enforced deterministically in code.

---

## 8. Key Takeaway

**Hallucinations** are confident but incorrect or unsupported LLM outputs. Combining **RAG**, **grounding**, **clear prompts**, **tool calling**, and **backend validation** dramatically reduces risk—while deterministic backend code must always own critical business rules.

---

## 9. Self-Check Quiz

1. **What is an LLM hallucination?**
   - **Answer:** A model generating unsupported or incorrect information confidently
2. **Which approach retrieves external information before generating an answer?**
   - **Answer:** RAG (Retrieval-Augmented Generation)
3. **Can RAG completely eliminate hallucinations?**
   - **Answer:** No, it reduces risk but does not guarantee correctness
4. **Who should enforce appointment availability and booking rules?**
   - **Answer:** Backend validation and database logic
