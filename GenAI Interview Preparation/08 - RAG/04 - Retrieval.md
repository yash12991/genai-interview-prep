# Retrieval (Deep Dive)

![RAG Retrieval: Hybrid Search, Query Transform & Two-Stage Reranking](./retrieval-diagram.svg)

> **Core Idea:** **Retrieval** searches indexed knowledge at query time to select the most relevant top-$k$ chunks for the LLM—combining **dense semantic search**, **sparse keyword search (BM25)**, **metadata filtering**, **query transformation**, and **two-stage reranking**.

---

## 1. Retrieval Step-by-Step

1. Receive user query (*"Which doctors are available for heart-related problems?"*).
2. Embed the query using the same compatible embedding model.
3. Apply backend-enforced **metadata filters** (e.g., `department`, `tenant_id`).
4. Search the index and rank candidate chunks.
5. Select **top-$k$** chunks (balancing token cost/noise vs missing context).
6. Pass retrieved chunks + question to the LLM.

---

## 2. Dense vs Sparse vs Hybrid Retrieval

| Method | How It Works | Strengths | Limitations |
| :--- | :--- | :--- | :--- |
| **Dense Retrieval** | Vector similarity on embeddings | Synonyms, paraphrasing, natural language | Can miss exact IDs, codes, SKUs |
| **Sparse Retrieval (BM25)** | Exact keyword & term-frequency matching | Exact names, error codes, appointment IDs (`APT-204`) | Misses synonyms with different wording |
| **Hybrid Retrieval** | Combines Dense + Sparse results | Best of both worlds (meaning + exact terms) | Requires rank fusion |

### Reciprocal Rank Fusion (RRF)
Combines ranked lists from Dense and Sparse retrievers without needing their raw scores to be on the same scale:
$$\text{RRF}(d) = \sum_{r \in R} \frac{1}{k_0 + \text{rank}_r(d)}$$
Documents ranked high across **both** retrievers float to the top.

---

## 3. Metadata Filtering & Security

```python
results = collection.query(
    query_texts=["cardiology consultation timings"],
    n_results=5,
    where={"department": "cardiology"}
)
```
> **Security Rule:** In multi-user/multi-tenant apps, **the trusted backend** must construct access-control filters from authenticated user permissions—never trust client-supplied `tenant_id` or role filters.

---

## 4. Query Transformation Techniques

When user queries don't match formal document phrasing:
- **Query Rewriting:** LLM rewrites vague queries into clear search queries.
- **Query Expansion:** Adds domain synonyms (`cardiology`, `heart specialist`).
- **Multi-Query Retrieval:** Generates 3–5 query variations, searches each, and merges results.
- **HyDE (Hypothetical Document Embeddings):** LLM generates a hypothetical answer, embeds *that* answer, and searches the real vector DB. *(Note: The hypothetical doc is strictly a search aid, never evidence!)*

---

## 5. Two-Stage Retrieval & Reranking

| Aspect | Bi-Encoder (Stage 1 Retriever) | Cross-Encoder (Stage 2 Reranker) |
| :--- | :--- | :--- |
| **How it encodes** | Encodes query and doc **separately** | Processes `[query, chunk]` **together** |
| **Speed / Scale** | Very fast across millions of vectors | Expensive per pair; run only on top 20–50 candidates |
| **Output** | Embeddings for similarity search | Direct relevance score for reordering |

**Flow:** `Million Chunks` → `Bi-Encoder / Hybrid (Top 20)` → `Cross-Encoder Reranker (Top 5)` → `LLM`

---

## 6. Retrieval Evaluation Metrics

| Metric | Formula / Meaning |
| :--- | :--- |
| **`Precision@k`** | $\frac{\text{Relevant chunks in top-}k}{k}$ |
| **`Recall@k`** | $\frac{\text{Relevant chunks in top-}k}{\text{Total relevant chunks}}$ |
| **`MRR`** | $\frac{1}{N}\sum_{i=1}^N \frac{1}{\text{rank}_i}$ (how early the 1st relevant chunk appears) |
| **`NDCG`** | Position-aware graded ranking quality |

> **Important:** Evaluate **retrieval** separately from **LLM answer quality**. Also set **relevance thresholds** so the app abstains when similarity search returns only weak, unrelated matches.

---

## 7. Important Interview Questions (with Answers)

1. **What is retrieval in RAG?**
   Searching indexed external knowledge at query time to fetch the most relevant chunks as context for the LLM.
2. **Dense vs Sparse retrieval?**
   Dense uses embeddings for semantic similarity; Sparse uses keyword matching (like BM25) for exact terms/IDs.
3. **What is Hybrid retrieval and RRF?**
   Running both dense and sparse search and merging their rankings using Reciprocal Rank Fusion ($\text{RRF}(d) = \sum \frac{1}{k_0 + \text{rank}_r(d)}$).
4. **What is the difference between a retriever and a reranker?**
   A fast first-stage retriever (bi-encoder) pulls ~20–50 candidates; a cross-encoder reranker scores `[query, chunk]` pairs together to reorder the top ~5.
5. **What is HyDE?**
   Hypothetical Document Embeddings—generating a hypothetical answer with an LLM and embedding it to improve semantic search alignment.
6. **What happens when retrieval returns irrelevant chunks?**
   The LLM may hallucinate or give wrong answers—fix via better chunking, hybrid search, metadata filtering, query rewriting, reranking, and similarity thresholds.

---

## 8. Key Takeaway

Even the smartest LLM fails if retrieval feeds it weak context—combining **hybrid search (BM25 + Vector)**, **query transformation**, **metadata filtering**, and **cross-encoder reranking** maximizes retrieval precision.

---

## 9. Self-Check Quiz

1. **Which retrieval method uses embeddings to understand semantic meaning?**
   - **Answer:** Dense retrieval
2. **Which algorithm is commonly used for keyword-based retrieval?**
   - **Answer:** BM25
3. **What is the purpose of a reranker?**
   - **Answer:** Reorder retrieved candidates by relevance to the query
4. **What does `Recall@k` measure?**
   - **Answer:** How many of the total relevant chunks appear in the top-$k$ results
5. **What is HyDE?**
   - **Answer:** Hypothetical Document Embeddings (embedding a hypothetical LLM answer to aid retrieval)
