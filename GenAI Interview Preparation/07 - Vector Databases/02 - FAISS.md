# FAISS – Facebook AI Similarity Search (Deep Dive)

![FAISS: Workflow & Index Types](./faiss-diagram.svg)

> **Core Idea:** **FAISS** (developed by Meta) is an open-source C++/Python **vector similarity-search library**—not a full managed database—designed to index and search dense vectors efficiently on CPU or GPU.

---

## 1. What is FAISS?

- **FAISS** stands for **Facebook AI Similarity Search**.
- Built in C++ with Python bindings (`faiss-cpu`, `faiss-gpu`), it finds the closest stored vectors to a query vector across thousands or millions of embeddings.
- **Important Distinction:** FAISS is a **similarity-search library**, not a complete managed vector database like Pinecone. Your application manages saving/loading indexes to disk, metadata filtering, and mapping vector IDs back to document chunks.

---

## 2. How FAISS Works (The `Index` Object)

1. Generate document embeddings as a `float32` NumPy array of shape `(N, dim)`.
2. Create a FAISS `Index` matching `dim`.
3. Add vectors via `index.add(embeddings)`.
4. Generate a `float32` query vector of shape `(1, dim)`.
5. Search via `distances, indices = index.search(query, k)`.
6. Map returned `indices` back to your original document chunks.

---

## 3. Key FAISS Index Types

| Index Type | Metric | Search Type | Key Trade-Off |
| :--- | :--- | :--- | :--- |
| **`IndexFlatL2`** | Squared Euclidean ($L_2$) | Exact | Simple baseline; no training; slower at million scale |
| **`IndexFlatIP`** | Inner Product | Exact | Higher score = closer; equals **Cosine Similarity** after `normalize_L2()` |
| **`IndexIVFFlat`** | $L_2$ or IP | Approximate (Clusters) | Needs `.train()`; searches only nearest clusters (`nprobe`) |
| **`IndexHNSWFlat`** | $L_2$ or IP | Approximate (Graph) | Very fast + high recall; uses more RAM |
| **`IndexIVFPQ`** | $L_2$ or IP | Approximate (Compressed) | IVF + Product Quantization; huge RAM savings, slight recall loss |

---

## 4. Python Implementation (`IndexFlatL2`)

```bash
pip install faiss-cpu numpy
```

```python
import faiss
import numpy as np

documents = [
    "Cardiology treats heart diseases.",
    "Dermatology treats skin diseases.",
    "The hospital provides free parking."
]

# Illustrative float32 embeddings (real apps use an embedding model)
embeddings = np.array([
    [0.9, 0.8, 0.1],
    [0.1, 0.2, 0.9],
    [0.2, 0.8, 0.1]
], dtype="float32")

dimension = 3
index = faiss.IndexFlatL2(dimension)
index.add(embeddings)
print("Total vectors:", index.ntotal)  # 3

query = np.array([[0.85, 0.75, 0.15]], dtype="float32")
k = 2
distances, indices = index.search(query, k)

for idx in indices[0]:
    print(documents[idx])
```

- `index.ntotal`: Number of stored vectors.
- For `IndexFlatL2`, **smaller distance** = closer match.

---

## 5. Cosine Similarity in FAISS (`IndexFlatIP` + Normalization)

FAISS does not have a separate "Cosine" index class—instead, **normalize** both document and query vectors with `faiss.normalize_L2()` and use `IndexFlatIP`:

```python
faiss.normalize_L2(embeddings)
faiss.normalize_L2(query)

index = faiss.IndexFlatIP(3)
index.add(embeddings)

scores, indices = index.search(query, 2)
```

For unit-normalized vectors:
$$\text{Cosine Similarity}(A, B) = A \cdot B$$
Here, **higher score** = closer match.

---

## 6. Exact Search vs Approximate Search in FAISS

| Aspect | Exact (`IndexFlatL2` / `IndexFlatIP`) | Approximate (`IVF` / `HNSW` / `IVFPQ`) |
| :--- | :--- | :--- |
| **Accuracy** | 100% exact nearest neighbors | Very high recall (may miss rare edge neighbors) |
| **Training** | No training step | `IVF` / `IVFPQ` require `.train()` on sample vectors |
| **Best Scale** | Up to ~100k vectors / benchmarking | Millions to billions of vectors |

---

## 7. FAISS vs Pinecone (Common Interview Question)

| Feature | FAISS | Pinecone |
| :--- | :--- | :--- |
| **Type** | Open-source similarity-search library | Managed cloud vector database service |
| **Hosting** | Runs inside your own app/server | Hosted & managed by Pinecone |
| **Persistence & Metadata** | You manage disk persistence & doc mapping | Built-in storage, namespaces & metadata filtering |
| **Hardware** | CPU / GPU inside your infra | Managed cloud scaling |

---

## 8. Important Interview Questions (with Answers)

1. **What is FAISS?**
   An open-source library developed by Meta (C++ with Python bindings) for fast similarity search and clustering of dense vectors.
2. **Is FAISS a full vector database?**
   No—it is a vector indexing & search library. Unlike Pinecone or ChromaDB, you manage persistence, metadata filtering, and document-ID mapping in your application.
3. **What is `IndexFlatL2`?**
   An exact nearest-neighbor index using squared Euclidean ($L_2$) distance (no training required).
4. **How do you compute Cosine Similarity in FAISS?**
   L2-normalize all document and query vectors (`faiss.normalize_L2`) and search with `IndexFlatIP` (Inner Product).
5. **What is IVF (`IndexIVFFlat`)?**
   Inverted File Index—clusters vectors into Voronoi cells and searches only the nearest `nprobe` clusters instead of scanning all vectors.
6. **What is HNSW (`IndexHNSWFlat`)?**
   Hierarchical Navigable Small World—a multi-layer proximity graph index offering fast queries and high recall at the cost of higher memory usage.
7. **What is Product Quantization (`IndexIVFPQ`)?**
   A compression technique that splits vectors into sub-vectors and quantizes them into compact codes to save RAM at massive scale.
8. **What do `index.add()` and `index.search()` do?**
   `index.add()` inserts vectors into the index; `index.search(query, k)` returns the top-$k$ distances/scores and vector IDs.
9. **Why does FAISS require `float32`?**
   FAISS's C++ SIMD/GPU kernels expect 32-bit floating-point NumPy arrays (`dtype="float32"`) for speed and memory efficiency.

---

## 9. Key Takeaways

- **FAISS** is Meta's high-speed vector similarity-search library (`IndexFlatL2`, `IndexFlatIP`, `IVF`, `HNSW`, `IVFPQ`).
- Always convert embeddings to **`float32`**.
- Use **`faiss.normalize_L2()` + `IndexFlatIP`** for cosine similarity.
- FAISS handles **vector indexing**, while your app handles **persistence, metadata, and mapping IDs back to chunks**.

---

## 10. Self-Check Quiz

1. **Who developed FAISS?**
   - **Answer:** Meta
2. **Which index performs exact L2 search?**
   - **Answer:** `IndexFlatL2`
3. **What should you do before using `IndexFlatIP` for cosine similarity?**
   - **Answer:** L2-normalize the vectors (`faiss.normalize_L2`)
4. **What does IVF do?**
   - **Answer:** Groups vectors into clusters and searches selected clusters
5. **What is Product Quantization used for?**
   - **Answer:** Vector compression to reduce memory usage
