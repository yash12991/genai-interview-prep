# Cosine Similarity

![Cosine Similarity: Formula, Geometry & RAG Ranking](./cosine-similarity-diagram.svg)

> **Core Idea:** **Cosine Similarity** measures how similar two vectors are by computing the cosine of the **angle ($\theta$)** between them—focusing on **direction** rather than vector length.

---

## 1. What is Cosine Similarity?

Cosine similarity measures the directional alignment of two vectors in vector space.
- A **smaller angle** ($\theta \to 0^\circ$) means **higher similarity** ($\cos 0^\circ = +1$).
- It is widely used in **RAG** and **semantic search** because it compares meaning direction without being distorted by vector magnitude.

---

## 2. Formula

$$\text{Cosine Similarity}(A, B) = \frac{A \cdot B}{\|A\|\|B\|}$$

Where:
- $A \cdot B = \sum_{i=1}^{n} a_i b_i$ (Dot product)
- $\|A\| = \sqrt{a_1^2 + a_2^2 + \cdots + a_n^2}$ (Magnitude / $L_2$ norm of $A$)
- $\|B\| = \sqrt{b_1^2 + b_2^2 + \cdots + b_n^2}$ (Magnitude / $L_2$ norm of $B$)

---

## 3. Step-by-Step Hand Calculation

Suppose:
$$A = [1, 2, 3], \quad B = [2, 3, 4]$$

1. **Dot Product:**
   $$A \cdot B = (1 \times 2) + (2 \times 3) + (3 \times 4) = 2 + 6 + 12 = 20$$
2. **Magnitudes:**
   $$\|A\| = \sqrt{1^2 + 2^2 + 3^2} = \sqrt{14}$$
   $$\|B\| = \sqrt{2^2 + 3^2 + 4^2} = \sqrt{29}$$
3. **Divide:**
   $$\text{Similarity} = \frac{20}{\sqrt{14} \times \sqrt{29}} \approx 0.993$$

`0.993` indicates very high directional similarity.

---

## 4. Interpreting Cosine Similarity Values

| Score | Angle ($\theta$) | Interpretation |
| :--- | :--- | :--- |
| **`+1`** | $0^\circ$ | Same direction (maximum similarity) |
| **`0`** | $90^\circ$ | Perpendicular / orthogonal (unrelated) |
| **`-1`** | $180^\circ$ | Opposite directions |

- Mathematical range: **$[-1, +1]$**.
- **Important:** A score of `0.8` does **not** universally mean "80% semantic match"—score distributions depend on the specific embedding model and dataset.

---

## 5. How Cosine Similarity is Used in RAG

1. Convert stored document chunks into vectors (at indexing time).
2. Convert the user's query (e.g., *"How can I book an appointment?"*) into a query vector.
3. Compute cosine similarity between the query vector and stored vectors.
4. Rank chunks by score and retrieve the top-$k$ most relevant ones:
   - `Doc A (Appointment booking)` → **`0.94`** *(Retrieved)*
   - `Doc C (Consultation timings)` → **`0.72`**
   - `Doc B (Hospital parking)` → **`0.18`**
5. Pass retrieved chunks as context to the LLM.

---

## 6. Cosine Similarity vs Euclidean Distance vs Dot Product

| Method | What It Measures | Key Interview Note |
| :--- | :--- | :--- |
| **Cosine Similarity** | Angle / direction | Ignores magnitude; standard for text embeddings |
| **Euclidean Distance ($L_2$)** | Straight-line distance | Sensitive to magnitude |
| **Dot Product** | Alignment × magnitude | Fastest; identical to Cosine Similarity when vectors are unit-normalized ($\|v\| = 1$) |

---

## 7. Python Example (`scikit-learn`)

```python
from sklearn.metrics.pairwise import cosine_similarity

A = [[1, 2, 3]]
B = [[2, 3, 4]]

score = cosine_similarity(A, B)
print(score)  # [[0.99258333]]
```

*(In production RAG, vector databases like FAISS, Pinecone, or ChromaDB execute approximate nearest-neighbor similarity search at scale.)*

---

## 8. Important Interview Questions (with Answers)

1. **What is cosine similarity?**
   A metric that measures the similarity between two vectors by calculating the cosine of the angle between them: $\frac{A \cdot B}{\|A\|\|B\|}$.
2. **What is its mathematical range?**
   From **$-1$** (opposite directions) to **$+1$** (identical direction), with **$0$** meaning perpendicular.
3. **Why is cosine similarity used in RAG?**
   It compares query and document embeddings by semantic direction to rank and retrieve the most relevant chunks.
4. **What is the difference between cosine similarity and Euclidean distance?**
   Cosine similarity measures the angle/direction between vectors; Euclidean distance measures the straight-line distance between their endpoints (which depends on magnitude).
5. **Does a high cosine similarity guarantee factual correctness?**
   No. It only measures vector closeness in embedding space—not factual accuracy or logical truth.

---

## 9. Key Takeaway

**Cosine Similarity** ($\frac{A \cdot B}{\|A\|\|B\|}$) measures directional similarity in **$[-1, +1]$** and powers semantic ranking in **RAG**—though high similarity alone never guarantees factual correctness.

---

## 10. Self-Check Quiz

1. **What does cosine similarity measure?**
   - **Answer:** Vector angle / directional similarity
2. **What is the mathematical range of cosine similarity?**
   - **Answer:** $-1$ to $+1$
3. **Which method measures straight-line distance?**
   - **Answer:** Euclidean distance
4. **Does high cosine similarity guarantee factual correctness?**
   - **Answer:** No
