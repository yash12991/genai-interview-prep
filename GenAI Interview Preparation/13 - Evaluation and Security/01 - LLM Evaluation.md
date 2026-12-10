# LLM Evaluation

![LLM Evaluation: Metrics, Judges & Production Evals](./llm-evaluation-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** You cannot improve what you cannot measure. **LLM Evaluation** systematically measures **quality** (correctness, faithfulness, relevance, format), **safety**, and **system performance** (TTFT, P95 latency, cost) using deterministic checks, LLM-as-a-Judge, and human review.

---

## Part 1: Theory & Architecture

### 1. Why Traditional Unit Tests Aren't Enough
Traditional software is deterministic (`f(x) == y`). LLMs are **probabilistic** and open-ended:
- Two valid answers can use completely different wording.
- Changing a single line in a system prompt or upgrading a model can silently break edge cases.
- **Perplexity** (how well a model predicts next tokens during pretraining) does **not** measure task helpfulness or factual accuracy in your app.

### 2. Offline vs Online Evaluation

| Dimension | Offline Evaluation | Online Evaluation |
| --- | --- | --- |
| **When** | Pre-deployment / CI-CD on every prompt or model change | In production on live user traffic |
| **Data** | Curated **Golden Dataset** (inputs + reference answers) | Real user queries, implicit signals, sampled traces |
| **Methods** | Exact match, JSON checks, LLM-as-a-Judge, RAGAS | A/B testing, thumbs up/down, escalation rate, latency |

### 3. Four Tiers of Evaluation Methods

1. **Deterministic / Code-Based (Fastest, Cheapest):**
   - Valid JSON / Pydantic schema parsing, regex checks, exact match, keyword presence, tool-call argument matching.
2. **Classic NLP & Embedding Similarity:**
   - **BLEU / ROUGE:** N-gram lexical overlap (weak for paraphrased answers).
   - **BERTScore / Embedding Cosine Similarity:** Semantic similarity between output and reference.
3. **LLM-as-a-Judge:**
   - A strong judge model scores outputs against a **rubric** (1–5 scale) or compares **Pairwise A vs B**.
   - **Known Biases:** *Position bias* (preferring first option), *Verbosity bias* (preferring longer answers), *Self-preference bias*. Mitigate by randomizing A/B order and using clear rubrics.
4. **Human Evaluation:**
   - Domain experts grade a sample to **calibrate** your LLM judge and validate high-stakes workflows.

### 4. Key Operational Metrics
- **TTFT (Time to First Token):** Critical for streaming UX.
- **P95 / P99 Latency:** Tail response time under load.
- **Tokens per Second (TPS)** & **Cost per Query**.

---

## Part 2: Practical Coding & Implementation

### 1. Deterministic + LLM-as-a-Judge Evaluation Harness (Python)

```python
import json
from pydantic import BaseModel, ValidationError

# 1. Golden test set
GOLDEN_DATASET = [
    {
        "question": "What are cardiology visiting hours?",
        "expected_keywords": ["9 AM", "5 PM"],
        "reference": "Cardiology consultations run from 9 AM to 5 PM.",
    },
]

# 2. Deterministic evaluator (JSON + keyword coverage)
class EvalResponse(BaseModel):
    answer: str
    department: str

def deterministic_eval(raw_output: str, expected_keywords: list[str]) -> dict:
    try:
        parsed = EvalResponse.model_validate_json(raw_output)
    except ValidationError as e:
        return {"valid_json": False, "keyword_score": 0.0, "error": str(e)}

    hits = sum(1 for kw in expected_keywords if kw.lower() in parsed.answer.lower())
    return {
        "valid_json": True,
        "keyword_score": hits / max(len(expected_keywords), 1),
    }

# 3. LLM-as-a-Judge rubric prompt (returns structured JSON score)
JUDGE_PROMPT = """You are a strict QA evaluator.
Question: {question}
Reference Answer: {reference}
Model Output: {output}

Score Correctness from 1 to 5 (5 = completely accurate, no hallucinations).
Return JSON only: {{"score": <int>, "reason": "<short explanation>"}}"""

def build_judge_payload(question: str, reference: str, output: str) -> str:
    return JUDGE_PROMPT.format(question=question, reference=reference, output=output)

# Example run
sample_out = json.dumps({"answer": "Cardiology is open 9 AM to 5 PM.", "department": "Cardiology"})
print(deterministic_eval(sample_out, GOLDEN_DATASET[0]["expected_keywords"]))
# {'valid_json': True, 'keyword_score': 1.0}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why is exact string matching usually insufficient for LLM evaluation?**
> LLMs can phrase correct answers in many valid ways. Exact match penalizes semantically identical paraphrases; combine schema checks with semantic or LLM-as-a-Judge scoring.

**Q2. What is LLM-as-a-Judge, and what are its biases?**
> Using a strong LLM with a scoring rubric to grade another model's output. Biases include position bias, verbosity bias, and self-preference—mitigated by swapping A/B order, concise rubrics, and human calibration.

**Q3. What is the difference between Offline and Online evaluation?**
> Offline eval runs pre-deployment against a golden dataset to catch regressions; online eval monitors live traffic via A/B tests, user feedback, latency, and error rates.

<details>
<summary>Quick Quiz 1: What metric measures how fast streaming starts for the user?</summary>
TTFT (Time to First Token).
</details>

<details>
<summary>Quick Quiz 2: How do you mitigate position bias in pairwise LLM-as-a-Judge?</summary>
Run the comparison twice with A and B swapped and check for consistency.
</details>
