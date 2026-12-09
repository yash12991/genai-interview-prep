# Vector Representations

![Vector Representations: Dimensions, Comparisons & Hybrid Search](./vector-representations-diagram.svg)

> **Core Idea:** Embedding models map text into fixed-length **numerical vectors** in a **vector space**, where semantic meaning is distributed across dimensions and similar meanings sit close together.

---

## 1. What is a Vector?

In ML and GenAI, a **vector** is an ordered list of floating-point numbers representing data in mathematical space:

$$A = [0.2,\ 0.8,\ 0.5] \quad (\text{dimension} = 3)$$
$$B = [0.3,\ 0.7,\ 0.6] \quad (\text{dimension} = 3)$$

---

## 2. What Does Each Number Mean?

Suppose `"Doctor appointment booking"` maps to:

$$[0.25,\ 0.81,\ -0.42,\ 0.63]$$

Does `0.25` mean `"doctor"` and `0.81` mean `"appointment"`? **No.**

- Individual dimensions generally do **not** have simple, human-readable labels.
- Semantic meaning is **distributed** across all dimensions of the vector, learned automatically during model training.

---

## 3. Vector Space & Embedding Dimension

- **Vector Space:** A mathematical coordinate space where vectors can be plotted and compared. Similar meanings cluster closer together; unrelated meanings sit farther apart.
- **Embedding Dimension:** The number of values in a vector.

| Vector | Dimension |
| :--- | :--- |
| `[0.2, 0.5]` | `2` |
| `[0.2, 0.5, 0.8]` | `3` |
| `[0.2, 0.5, 0.8, 0.1]` | `4` |

Real embedding models typically output **384, 768, 1536, or 3072** dimensions. A vector database collection requires all vectors to share a **consistent dimension**.

---

## 4. How Are Vectors Compared?

Consider $A = [1, 2, 3]$ and $B = [2, 4, 6]$ (they point in the exact same direction, even though $B$ has twice the magnitude). Three common comparison metrics are:

| Metric | What It Measures | Key Property |
| :--- | :--- | :--- |
| **Cosine Similarity** | Angle ($\theta$) between two vectors | Ignores magnitude; ideal for text embeddings |
| **Euclidean Distance ($L_2$)** | Straight-line distance between vector endpoints | Sensitive to vector magnitude |
| **Dot Product** | Alignment and magnitude together | Fast; equals cosine similarity when vectors are unit-normalized |

---

## 5. Why Vector Representations Matter in RAG

- **Stored document:** *"Patients can book appointments through the hospital website."*
- **User query:** *"How can I schedule a doctor visit online?"*

Even though the exact keywords differ (`book` vs `schedule`, `appointments` vs `doctor visit`), their embeddings lie close together in vector space—allowing **semantic search** to retrieve the right document.

---

## 6. Keyword Search vs Vector Search vs Hybrid Search

| Feature | Keyword Search (BM25) | Vector Search (Semantic) | Hybrid Search |
| :--- | :--- | :--- | :--- |
| **How it matches** | Exact words / term frequency | Numerical vector similarity | Combines **both** BM25 + Vector scores |
| **Strength** | Exact names, IDs, codes, SKUs | Natural-language synonyms & intent | Best overall recall & precision |
| **Limitation** | Misses synonyms/paraphrases | Can miss exact rare identifiers | Slightly more indexing/ranking logic |

---

## 7. Important Interview Questions (with Answers)

1. **What is a vector in machine learning?**
   An ordered list of numbers representing data (such as text, images, or features) in a mathematical space.
2. **What is an embedding dimension?**
   The fixed number of numerical values in an embedding vector (e.g., 1536), determined by the embedding model.
3. **Does each vector dimension represent one specific word or concept?**
   No. Meaning is distributed across all dimensions as learned latent features rather than human-readable tags.
4. **What is vector space?**
   A mathematical space where embeddings live and can be compared geometrically—similar meanings cluster close together.
5. **What is the difference between keyword search and vector search?**
   Keyword search (like BM25) matches exact terms; vector search compares semantic embeddings to retrieve results with similar meaning even when wording differs.
6. **Name three ways to compare vectors.**
   Cosine similarity, Euclidean distance ($L_2$), and Dot product.

---

## 8. Key Takeaway

**Vector representations** encode distributed semantic meaning into fixed-dimension numerical arrays—enabling **vector search** and **hybrid search** in modern RAG systems.

---

## 9. Self-Check Quiz

1. **What does embedding dimension mean?**
   - **Answer:** Number of numerical values in a vector
2. **Does each embedding dimension have a simple human-readable meaning?**
   - **Answer:** No, meaning is distributed across dimensions
3. **Which method compares the angle between two vectors?**
   - **Answer:** Cosine similarity
4. **What is hybrid search?**
   - **Answer:** Combining keyword search (e.g., BM25) and vector search
