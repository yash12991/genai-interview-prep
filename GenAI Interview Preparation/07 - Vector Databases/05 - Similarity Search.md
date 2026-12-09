# Similarity Search (Deep Dive)

![Similarity Search: Metrics, Normalization & ANN Algorithms](./similarity-search-diagram.svg)

> **Core Idea:** **Similarity Search** compares a query embedding against stored document embeddings using a distance/similarity metric (Cosine, Euclidean, or Dot Product) and an indexing strategy (Exact or ANN like HNSW/IVF) to return the top-$k$ most relevant chunks.

---

## 1. Three Core Similarity Metrics

| Metric | Formula | What It Measures | Better Score |
| :--- | :--- | :--- | :--- |
| **Cosine Similarity** | $\frac{A \cdot B}{\|A\|\|B\|}$ | Angle / direction ($[-1, +1]$) | **Higher** (`0.95 > 0.60`) |
| **Euclidean Distance ($L_2$)** | $\sqrt{\sum_{i=1}^n (A_i - B_i)^2}$ | Straight-line distance | **Lower** (`0.20 < 1.50`) |
| **Dot Product** | $\sum_{i=1}^n A_i B_i$ | Alignment × magnitude | **Higher** |

### Quick Hand Calculations
- **Cosine:** $A=[1, 2]$, $B=[2, 4]$ → same direction → $\text{Cosine}(A, B) = 1.0$.
- **Euclidean ($L_2$):** $A=[1, 2]$, $B=[4, 6]$ → $\sqrt{(4-1)^2 + (6-2)^2} = \sqrt{9 + 16} = 5$.
- **Dot Product:** $A=[1, 2]$, $B=[3, 4]$ → $(1 \times 3) + (2 \times 4) = 11$.

> **Interview Trap:** Never say "a higher score is always better"—for **Euclidean ($L_2$)** distance, **lower** means closer!

---

## 2. Why Vector Normalization Matters

Normalizing a vector scales its length (magnitude) to `1`:
$$A' = \frac{A}{\|A\|}$$
*(Example: $A = [3, 4] \Rightarrow \|A\| = 5 \Rightarrow A' = [0.6, 0.8]$.)*

For **unit-normalized vectors**:
$$\text{Cosine}(A, B) = A \cdot B$$
$$\|A - B\|^2 = 2\bigl(1 - \text{Cosine}(A, B)\bigr)$$

This means **Cosine Similarity, Dot Product, and squared Euclidean distance produce identical rankings** on normalized vectors!

---

## 3. Exact Search vs Approximate Nearest Neighbor (ANN)

- **Exact Search:** Compares the query against **every** vector ($O(N)$). Zero approximation error, ideal for small datasets or benchmarks (e.g., FAISS `IndexFlatL2`).
- **ANN Search:** Uses smart data structures/indexes to search only promising regions ($O(\log N)$), trading tiny recall loss for massive speedups at million/billion scale.

### HNSW vs IVF (Two Classic ANN Algorithms)
| Feature | HNSW (Hierarchical Navigable Small World) | IVF (Inverted File Index) |
| :--- | :--- | :--- |
| **Structure** | Multi-layer proximity **graph** | K-means **clusters** (`nlist` cells) |
| **Search Strategy** | Navigates sparse upper layer → dense lower layer | Searches only the closest `nprobe` clusters |
| **Trade-Off** | Very fast & high recall, **higher RAM** | Lower RAM, tune `nprobe` for recall vs speed |

---

## 4. Top-$k$ & Retrieval Evaluation (`Recall@k`)

- **Top-$k$:** Caps how many nearest chunks are returned (too high → extra tokens, noise, latency; too low → misses context).
- **`Recall@k`:** Measures what fraction of all relevant documents appear in the top-$k$ results:
  $$\text{Recall@}k = \frac{\text{Relevant documents retrieved in top-}k}{\text{Total relevant documents}}$$
  *(Example: 4 of 5 relevant docs retrieved in top-5 → $\text{Recall@5} = 4/5 = 80\%$.)*
- **Other Retrieval Metrics:** `Precision@k` (fraction of top-$k$ that are relevant), `MRR` (rank of first relevant hit), and `NDCG` (position-aware graded ranking quality).

---

## 5. Similarity Search in a Production RAG Pipeline

`User Query` → `Query Embedding` → `Metadata Filter` → `Top-K Similarity Search` → *(Optional)* `Cross-Encoder Reranker` → `LLM` → `Grounded Answer`

---

## 6. Important Interview Questions (with Answers)

1. **What is similarity search?**
   Comparing a query vector against stored document vectors using a distance/similarity metric to retrieve the closest matches.
2. **What is the difference between Cosine Similarity and Euclidean Distance?**
   Cosine measures the angle/direction between vectors (higher = closer); Euclidean measures straight-line distance (lower = closer).
3. **Why does normalization matter?**
   On unit-normalized vectors ($\|v\|=1$), Dot Product equals Cosine Similarity and squared $L_2$ gives the exact same ranking.
4. **What is ANN?**
   Approximate Nearest Neighbor—indexed search (like HNSW or IVF) that finds near-exact matches fast without scanning every vector.
5. **How do HNSW and IVF differ?**
   HNSW navigates a multi-layer graph (fast, high recall, more RAM); IVF clusters vectors and searches only the nearest `nprobe` clusters.
6. **What is `Recall@k`?**
   The fraction of all relevant documents captured within the top-$k$ retrieved results.

---

## 7. Key Takeaways

- **Cosine** = angle (higher better); **Euclidean ($L_2$)** = distance (lower better); **Dot Product** = alignment × magnitude.
- **Normalization** makes Cosine, Dot Product, and $L_2$ rankings equivalent.
- **HNSW** (graph) and **IVF** (clusters) power fast **ANN** search at scale.
- Evaluate retrieval independently of the LLM using **`Recall@k`, `Precision@k`, `MRR`, and `NDCG`**.

---

## 8. Self-Check Quiz

1. **Which metric measures the angle between vectors?**
   - **Answer:** Cosine similarity
2. **For Euclidean distance, which result is better?**
   - **Answer:** Lower
3. **What is HNSW based on?**
   - **Answer:** Multi-layer proximity graphs
4. **What does IVF do?**
   - **Answer:** Divides vectors into clusters and searches selected clusters (`nprobe`)
5. **What does `Recall@k` measure?**
   - **Answer:** Fraction of relevant documents found in the top-$k$ results
