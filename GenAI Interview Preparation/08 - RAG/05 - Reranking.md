# Reranking (Deep Dive)

![RAG Reranking: Bi-Encoder vs Cross-Encoder & Two-Stage Retrieval](./reranking-diagram.svg)

> **Core Idea:** **Reranking** takes the candidate documents returned by a fast first-stage retriever (e.g., top 20–50) and reorders them using a more accurate relevance model—typically a **Cross-Encoder**—so the best top 3–5 chunks reach the LLM.

---

## 1. What is Reranking & Why Do We Need It?

First-stage vector search optimizes for speed across thousands/millions of chunks, so embedding similarity can sometimes rank a **broadly related** document above the **exact** answer.

**Example Query:** *"Can I get a refund if I cancel my appointment?"*
- **Before Reranking:** `#1 General policies`, `#2 Booking`, **`#3 Cancellation & refunds`**
- **After Reranking:** **`#1 Cancellation & refunds`**, `#2 Booking`, `#3 General policies`

> **Critical Limitation:** A reranker **cannot** recover a relevant document that the first-stage retriever failed to retrieve! High Stage-1 `Recall@k` is still essential.

---

## 2. Bi-Encoder vs Cross-Encoder

| Feature | Bi-Encoder (Stage 1 Retriever) | Cross-Encoder (Stage 2 Reranker) |
| :--- | :--- | :--- |
| **Input Processing** | Encodes Query and Document **separately** | Processes `[Query + Document]` **together** |
| **Precomputation** | Document vectors precomputed & stored in DB | Cannot precompute (must run per query-doc pair) |
| **Speed / Scale** | Fast across millions of chunks | Slow/expensive → run only on top 20–50 candidates |
| **Accuracy** | Good semantic approximation | **Much higher** pairwise relevance precision |

---

## 3. Two-Stage Retrieval Architecture

`100,000 Chunks` → **Stage 1: Retriever (Bi-Encoder / BM25 / Hybrid)** → `Top 50 Candidates` → **Stage 2: Cross-Encoder Reranker** → `Final Top 5 Chunks` → **LLM**

- **Stage 1** prioritizes **speed and recall**.
- **Stage 2** prioritizes **precision and ranking order**.

---

## 4. Types of Rerankers & Score Interpretation

- **Dedicated Cross-Encoder Rerankers:** `BGE Reranker`, Sentence-Transformers `CrossEncoder`, `Cohere Rerank`.
- **LLM-Based Reranking:** Prompting an LLM to rank candidates (flexible, but slower, costlier, and less consistent).

> **Interview Tip:** A reranking score (e.g., `0.94`) is **not** necessarily a calibrated probability ("94% chance of relevance")—its scale depends on the model (logits vs sigmoid).

---

## 5. Python Implementation (`sentence-transformers`)

```bash
pip install sentence-transformers
```

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")

query = "What is the hospital refund policy?"
documents = [
    "The hospital provides cardiology services.",
    "Patients may receive refunds under the cancellation policy.",
    "Appointments can be booked online."
]

pairs = [[query, doc] for doc in documents]
scores = model.predict(pairs)

ranked = sorted(zip(documents, scores), key=lambda x: x[1], reverse=True)
for doc, score in ranked:
    print(f"{score:.4f} | {doc}")
```

---

## 6. Evaluating Reranking

Evaluate **both** Stage-1 retrieval and Stage-2 reranked ordering:
- **`MRR` (Mean Reciprocal Rank):** How high the first relevant document ranks.
- **`NDCG@k`:** Graded, position-aware ranking quality.
- **`Precision@k` & `Recall@k`:** Relevance density and coverage in top-$k$.

---

## 7. Important Interview Questions (with Answers)

1. **What is reranking in RAG?**
   Reordering initially retrieved candidate chunks by deep pairwise relevance to the user's query before passing context to the LLM.
2. **Why do we need a reranker if vector search already returns similarity scores?**
   Bi-encoder vector similarity encodes query and document independently; a cross-encoder evaluates them jointly for much sharper relevance ranking.
3. **What is the difference between a bi-encoder and a cross-encoder?**
   Bi-encoders embed query and document separately (fast, indexable); cross-encoders process `[query, document]` together through full self-attention (accurate, slower).
4. **Why not run a cross-encoder across the entire database?**
   Scoring millions of `[query, doc]` pairs at query time would be far too slow and expensive—so Stage 1 narrows the set to 20–50 candidates first.
5. **Can reranking fix poor Stage-1 retrieval?**
   No—it can only reorder the candidates it receives, never recover missed documents.
6. **Is a reranking score a probability?**
   Not necessarily—many cross-encoders output uncalibrated logits whose range depends on the specific model.

---

## 8. Key Takeaway

**Two-stage retrieval** pairs a fast **Bi-Encoder / Hybrid Retriever** (for broad candidate recall) with a **Cross-Encoder Reranker** (for sharp top-$k$ precision) before calling the LLM.

---

## 9. Self-Check Quiz

1. **What does a bi-encoder do?**
   - **Answer:** Encodes query and document separately into embeddings
2. **Which model architecture is commonly used for reranking?**
   - **Answer:** Cross-Encoder
3. **Why use a first-stage retriever before a reranker?**
   - **Answer:** To narrow down candidates so expensive cross-encoder scoring only runs on a small set
4. **Can reranking recover a relevant document that retrieval missed?**
   - **Answer:** No
5. **Does a reranking score of `0.95` always mean 95% probability of relevance?**
   - **Answer:** No
