# Guardrails in GenAI Applications

![AI Guardrails: Input, Retrieval, Tool & Output Safety](./guardrails-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **Guardrails** are programmable safety, reliability, and policy checkpoints placed around an LLM (before input, during tool calls, and after output) so the application stays accurate, compliant, and safe—even when the model or user misbehaves.

---

## Part 1: Theory & Architecture

### 1. Why System Prompts Alone Are Not Guardrails
System prompts are soft instructions that can be overridden or forgotten. **Guardrails** are **external, enforced checks** in your application code:
- **Input Guardrails:** PII redaction, prompt-injection detection, topic/scope filtering, max length limits.
- **Execution / Tool Guardrails:** Tool allowlists, Pydantic argument validation, RBAC permissions, Human-in-the-Loop (HITL) gates.
- **Output Guardrails:** JSON schema validation, toxicity/safety moderation, PII leak checks, RAG groundedness/faithfulness verification.

### 2. Deterministic vs Classifier-Based Guardrails

| Type | Examples | Latency | Best For |
| --- | --- | --- | --- |
| **Deterministic** | Regex PII masking, Pydantic schemas, keyword blocklists, max tokens | ~1–5 ms | Format guarantees, known secrets, hard limits |
| **Classifier / Model-Based** | Llama Guard, NeMo Guardrails, Microsoft Presidio, NLI grounding | ~50–300 ms | Semantic jailbreaks, toxicity, off-topic intent, hallucination detection |

> [!TIP]
> Run **cheap deterministic checks first** (fail fast), and run semantic classifiers in parallel or asynchronously where appropriate to keep latency low.

---

## Part 2: Practical Coding & Implementation

### Input PII Redaction + Output Schema & Grounding Guardrail (Python)

```python
import re
from pydantic import BaseModel, ValidationError

# 1. Input Guardrail: Redact emails & phone numbers before sending to LLM
EMAIL_RE = re.compile(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+")
PHONE_RE = re.compile(r"\b\d{10}\b")

def input_guardrail(user_text: str, max_chars: int = 2000) -> tuple[bool, str]:
    if len(user_text) > max_chars:
        return False, "Input exceeds maximum allowed length."
    sanitized = EMAIL_RE.sub("[REDACTED_EMAIL]", user_text)
    sanitized = PHONE_RE.sub("[REDACTED_PHONE]", sanitized)
    return True, sanitized

# 2. Output Guardrail: Enforce structured schema + block leaked secrets
class SafeAnswer(BaseModel):
    answer: str
    sources: list[str]

FORBIDDEN_PATTERNS = ("sk-", "BEGIN PRIVATE KEY", "SELECT * FROM")

def output_guardrail(raw_json: str) -> SafeAnswer:
    for pattern in FORBIDDEN_PATTERNS:
        if pattern in raw_json:
            raise ValueError(f"Blocked sensitive pattern in output: {pattern}")
    return SafeAnswer.model_validate_json(raw_json)

# Demo
ok, clean = input_guardrail("My email is patient@example.com and phone 9876543210")
print(ok, clean)
# True My email is [REDACTED_EMAIL] and phone [REDACTED_PHONE]
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. What is the difference between a system prompt and a guardrail?**
> A system prompt is a probabilistic instruction to the LLM, whereas a guardrail is an external, enforced check in application code (input, tool, or output) that blocks, redacts, or retries unsafe/invalid behavior.

**Q2. What are the three places guardrails should be applied?**
> **Input** (PII redaction, injection/topic checks), **Tool/Execution** (allowlists, RBAC, HITL), and **Output** (schema validation, toxicity, secret leaks, groundedness).

**Q3. How do you balance guardrail safety with latency?**
> Layer fast deterministic checks (regex, length, Pydantic) first, and run lightweight specialized classifiers (e.g., Llama Guard) in parallel rather than chaining multiple slow large-LLM calls.

<details>
<summary>Quick Quiz 1: Why should you redact PII in an input guardrail?</summary>
To prevent sensitive user data from being sent to third-party LLM providers or leaked into logs.
</details>

<details>
<summary>Quick Quiz 2: Name two popular open-source guardrail frameworks/models.</summary>
NeMo Guardrails, Guardrails AI, Llama Guard, and Microsoft Presidio.
</details>
