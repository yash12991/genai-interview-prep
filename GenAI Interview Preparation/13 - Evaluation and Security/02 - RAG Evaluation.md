# RAG Evaluation — Complete Deep Dive

![RAG Evaluation: Metrics, Frameworks & Debugging Flow](./rag-evaluation-diagram.svg)

> **Core Idea:** A fluent LLM answer does **not** mean your RAG pipeline works. **RAG Evaluation** measures **Retrieval**, **Generation**, and **Production Operations** separately so you can pinpoint whether failures come from missed documents or unfaithful generation.

---

## 1. Three Dimensions of RAG Evaluation

1. **Retrieval Evaluation:** Did the retriever find and rank the right documents?
2. **Generation Evaluation:** Did the LLM stay faithful to the retrieved context and answer the question?
3. **End-to-End & Production Evaluation:** Latency (`p50`/`p95`/`p99`), token cost, reliability, security, and CI/CD regression gates.

---

## 2. Retrieval Metrics (With Formulas)

Suppose a knowledge base has **3 relevant docs** (`D1, D2, D4`) and the retriever returns top-3: `[D3 (No), D1 (Yes), D4 (Yes)]`.

| Metric | Formula | Example Value | What It Measures |
| :--- | :--- | :--- | :--- |
| **`Precision@K`** | $\frac{\text{Relevant in top-}K}{K}$ | $2/3 = 66.7\%$ | Signal-to-noise ratio in retrieved chunks |
| **`Recall@K`** | $\frac{\text{Relevant in top-}K}{\text{Total relevant docs}}$ | $2/3 = 66.7\%$ | Coverage of all relevant docs |
| **`F1 Score`** | $2 \times \frac{P \times R}{P + R}$ | $0.667$ | Harmonic mean balancing Precision & Recall |
| **`MRR`** | $\frac{1}{N}\sum_{i=1}^N \frac{1}{\text{rank}_i}$ | $1/2 = 0.5$ | How high the **first** relevant doc ranks |
| **`NDCG@K`** | $\frac{\text{DCG@K}}{\text{IDCG@K}}$, $\text{DCG}=\sum \frac{2^{rel_i}-1}{\log_2(i+1)}$ | $[0, 1]$ | Graded ranking quality (rewards top positions) |

---

## 3. Generation & Context Metrics

| Metric | Core Question |
| :--- | :--- |
| **Faithfulness** | Are all claims in the answer supported by the retrieved context? *(Note: Can still be factually wrong if retrieved context is stale!)* |
| **Answer Relevance** | Does the response actually address the user's question? |
| **Context Relevance** | Is the retrieved context focused and useful (without clutter)? |
| **Context Precision** | Are relevant chunks ranked near the top of the retrieved context? |
| **Context Recall** | Does the retrieved context contain all evidence needed vs ground truth? |
| **Answer Correctness** | Is the answer factually accurate compared to the verified reference? |
| **Answer Similarity** | Semantic similarity to reference *(watch out for wrong numbers/dates!)* |

---

## 4. Evaluation Datasets & Splitting

Build a diverse test set covering: simple lookups, exact IDs (`POL-204`), multi-hop questions, ambiguous queries, **unanswerable questions** (to test abstention), time-sensitive facts, and **security/ACL tests**.

- **Ground Truth:** Verified human reference answers + expected chunk IDs (an LLM output is *not* automatically ground truth).
- **Splitting:** Keep a **Dev set** (for tuning chunking/prompts), **Validation set**, and a **held-out Test set** to avoid overfitting.

---

## 5. Evaluation Frameworks & LLM-as-a-Judge

| Tool | Primary Strength |
| :--- | :--- |
| **Ragas** | RAG-specific metrics (`Faithfulness`, `AnswerRelevancy`, `ContextPrecision`, `ContextRecall`) |
| **LangSmith** | Execution tracing, datasets, experiments, and production monitoring |
| **DeepEval** | Unit-test-style LLM & RAG assertions for CI/CD |

### LLM-as-a-Judge
Uses a judge LLM to score semantic correctness and faithfulness when wording differs from the reference.
- **Pros:** Evaluates nuanced meaning at scale with explanations.
- **Cons:** Judge bias/hallucinations, cost, variance, and potential misses on subtle numbers—always pair with deterministic checks and human review for high-stakes domains.

---

## 6. Production Metrics, CI/CD Gates & Debugging

### Production Ops
- **Latency:** Track `p50`, `p95`, `p99` across query rewrite, embedding, retrieval, reranking, and generation.
- **Cost & Reliability:** Monitor input/output tokens, API errors, timeouts, empty retrievals, and safety/ACL violations.
- **CI/CD Regression Gates:** Run the eval suite on every chunking, embedding, or prompt change before deploying (e.g., `Recall@5 >= 0.85`, `Faithfulness >= 0.90`, `Unauthorized Retrieval = 0`).

### Debugging a Wrong RAG Answer
> **Golden Rule:** Always inspect the **retrieved context** *before* blaming the LLM!
- **Correct docs missing?** → **Retrieval Failure** (fix chunking, embeddings, query rewriting, hybrid search, filters, `top_k`).
- **Correct docs present, wrong answer?** → **Generation Failure** (fix system prompt, grounding rules, context ordering, model, or validation).

---

## 7. Important Interview Questions (with Answers)

1. **What is RAG evaluation?**
   Measuring retrieval quality, context quality, generation faithfulness/correctness, and production latency/cost/safety separately.
2. **What is the difference between `Precision@K` and `Recall@K`?**
   `Precision@K` measures what fraction of retrieved chunks are relevant; `Recall@K` measures what fraction of all relevant chunks were retrieved.
3. **What are `MRR` and `NDCG`?**
   `MRR` measures how high the first relevant document ranks; `NDCG` evaluates the full ranked list using graded relevance scores discounted by position.
4. **What is Faithfulness?**
   Whether every claim in the generated answer is strictly supported by the retrieved context (even if the context itself is later found outdated).
5. **What is Context Precision vs Context Recall?**
   Context Precision checks if relevant chunks are ranked above irrelevant ones; Context Recall checks if retrieved context covers all evidence needed for the ground-truth answer.
6. **What is LLM-as-a-Judge?**
   Using an LLM to grade another model's output against criteria like faithfulness or relevance—fast and semantic, but requires deterministic/human checks to counter judge bias.
7. **How do you debug an incorrect RAG answer?**
   Inspect retrieved chunks first: if evidence is missing, fix retrieval; if evidence is present, fix prompting, context ordering, or generation validation, then re-run regression evals.

---

## 8. Key Takeaway

**RAG Evaluation** isolates **Retrieval** (`Precision@K`, `Recall@K`, `MRR`, `NDCG`) from **Generation** (`Faithfulness`, `Answer Relevance`, `Correctness`) and **Production Ops** (`p95 latency`, cost, ACL safety)—enabling data-driven CI/CD regression gates.

---

## 9. Self-Check Quiz

1. **A retriever returns 10 documents, and 8 are relevant. What is `Precision@10`?**
   - **Answer:** 80% ($8/10$)
2. **There are 5 relevant documents in the collection, and the retriever finds 4. What is `Recall@K`?**
   - **Answer:** 80% ($4/5$)
3. **Which metric measures the rank of the first relevant result?**
   - **Answer:** MRR (Mean Reciprocal Rank)
4. **The answer includes a claim not supported by retrieved context. Which metric is affected?**
   - **Answer:** Faithfulness
5. **Which metric evaluates whether retrieved context contains the evidence needed to answer?**
   - **Answer:** Context recall
6. **What is the purpose of an evaluation dataset?**
   - **Answer:** Provide diverse test questions and verified ground-truth references
7. **Which tool is especially useful for tracing LangChain execution steps?**
   - **Answer:** LangSmith
8. **What is LLM-as-a-Judge?**
   - **Answer:** Using an LLM to evaluate another model's output against defined criteria
9. **The correct document was retrieved, but the generated answer is wrong. What should you inspect first?**
   - **Answer:** Generation prompt and context construction
10. **Why run regression evaluation after changing chunk size?**
    - **Answer:** To verify the change didn't degrade retrieval or answer quality before deploying
