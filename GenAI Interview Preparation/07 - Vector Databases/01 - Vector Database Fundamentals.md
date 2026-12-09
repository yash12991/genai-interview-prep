# Vector Database Fundamentals

![Vector Database Fundamentals: Storage, Indexing & RAG Retrieval](./vector-db-fundamentals-diagram.svg)

> **Core Idea:** A **Vector Database** stores, indexes, and searches high-dimensional numerical embeddings—enabling fast **semantic similarity search** and **metadata filtering** at scale for RAG applications.

---

## 1. Why Do We Need Vector Databases?

Traditional keyword search struggles when users phrase questions differently from documents:
- **User query:** *"Which doctor can help me with a heart problem?"*
- **Document:** *"Our cardiology department provides consultation for patients with cardiovascular conditions."*

Keyword matching misses this because `"heart problem"` $\neq$ `"cardiovascular conditions"`. A **vector database** compares their **embeddings** to retrieve results by **semantic meaning**.

---

## 2. What Does a Vector Database Store?

Each stored record typically contains:
1. **ID:** Unique identifier (`"doc_101"`)
2. **Vector (Embedding):** Dense numerical array (`[0.21, 0.85, 0.42, 0.13, ...]`)
3. **Payload / Original Text:** The chunk text passed to the LLM
4. **Metadata:** Structured attributes for filtering (`{"department": "Cardiology", "city": "Jalgaon", "source": "hospital_services.pdf"}`)

---

## 3. How Vector Search Works in RAG

### Offline Ingestion
`Documents` → `Chunking` → `Embedding Model` → `Vector Database + Index`

### Online Query & Retrieval
1. User submits a query (*"Where can I get help for heart disease?"*).
2. The **same compatible embedding model** converts the query into a vector.
3. Optional **metadata filters** narrow the candidate set (e.g., `city == "Jalgaon"`).
4. **Similarity search** ranks vectors using a distance metric (Cosine, L2, or Dot Product) and returns **top-$k$** chunks.
5. **The LLM** receives those retrieved chunks as context and generates the grounded answer.

> **Key Distinction:** The vector database **retrieves** relevant context; **the LLM** generates the final answer.

---

## 4. Core Concepts (Interview Depth)

### A. Similarity Metrics
- **Cosine Similarity:** Measures angle/direction (standard for normalized text embeddings).
- **Euclidean Distance ($L_2$):** Measures straight-line distance.
- **Dot Product:** Measures alignment × magnitude (fastest when vectors are unit-normalized).

### B. Metadata Filtering
Combines semantic vector search with structured field conditions (`department = "Cardiology" AND city = "Jalgaon"`), preventing irrelevant chunks from entering top-$k$.

### C. Top-$k$ Retrieval & `Recall@k`
- **Top-$k$:** Returns the $k$ closest matching chunks (e.g., `top_k=5`).
- **`Recall@k`:** Evaluation metric measuring what fraction of the true relevant items appear inside the top-$k$ retrieved results.

### D. Exact Search vs Approximate Nearest Neighbor (ANN)

| Aspect | Exact Search (Flat / Brute-Force) | ANN Search (Indexed) |
| :--- | :--- | :--- |
| **How it searches** | Compares query against **every** vector | Uses an index structure to skip irrelevant regions |
| **Accuracy** | 100% exact nearest neighbors | Very high recall (trades tiny exactness for massive speed) |
| **Scalability** | Slow on millions of vectors ($O(N)$) | Fast at million/billion scale ($O(\log N)$) |

### E. Common ANN Indexing Methods
- **HNSW (Hierarchical Navigable Small World):** Multi-layer proximity graph. Very fast queries and high `Recall@k`, at the cost of higher RAM usage.
- **IVF (Inverted File Index):** Clusters vectors (e.g., via k-means) and searches only the closest `nprobe` clusters. Good speed/memory balance.
- **Product Quantization (PQ):** Compresses high-dimensional float vectors into compact quantized codes, slashing RAM usage for huge datasets.

---

## 5. Vector Database vs Traditional Database

| Feature | Traditional Database | Vector Database |
| :--- | :--- | :--- |
| **Primary Data** | Structured rows, tables, JSON | High-dimensional embeddings + metadata |
| **Core Query Type** | Exact SQL filters, joins, transactions | Approximate similarity search (ANN) |
| **Examples** | PostgreSQL, MySQL | Pinecone, ChromaDB, Qdrant, Milvus, FAISS |

> **Important Nuance:** These categories overlap! PostgreSQL supports vector storage and HNSW/IVF indexing via **`pgvector`**, while dedicated vector databases also support rich metadata filtering.

---

## 6. Important Interview Questions (with Answers)

1. **What is a vector database?**
   A specialized database designed to store, index, and query high-dimensional embedding vectors (alongside text and metadata) via similarity search.
2. **Why do we use a vector database in RAG?**
   To retrieve semantically relevant document chunks at low latency even when the user's wording doesn't exactly match the document keywords.
3. **What is metadata filtering?**
   Combining semantic vector similarity search with structured attribute filters (e.g., `department`, `date`, `tenant_id`).
4. **What is top-$k$ retrieval?**
   Returning the $k$ nearest matching vectors/chunks for a given query embedding.
5. **What is ANN and why is it needed?**
   Approximate Nearest Neighbor search uses indexes like HNSW or IVF to find near-exact matches in milliseconds across millions of vectors without brute-force scanning every vector.
6. **How do HNSW, IVF, and PQ differ?**
   HNSW uses a multi-layer graph for top speed/recall (more RAM); IVF partitions vectors into clusters and searches nearby clusters; PQ compresses vectors to save memory.
7. **Can PostgreSQL or MySQL perform vector search?**
   Yes—PostgreSQL supports vector indexing and similarity search via the `pgvector` extension, which is great when you want relational + vector queries in one database.
8. **Does a vector database generate answers?**
   No. It only retrieves relevant chunks; the LLM generates the response.

---

## 7. Key Takeaways

- Vector databases store **embeddings + text + metadata** and enable **semantic search**.
- **ANN indexes (HNSW, IVF, PQ)** make million-scale retrieval fast by trading negligible exactness for huge speedups.
- **Metadata filtering** + **top-$k$** + **hybrid search** are essential for high-precision RAG.
- Traditional DBs like **PostgreSQL (`pgvector`)** can also serve as vector stores depending on scale.

---

## 8. Self-Check Quiz

1. **What is the primary purpose of a vector database?**
   - **Answer:** Store, index, and search embeddings via similarity search
2. **What does `top_k = 5` mean?**
   - **Answer:** Retrieve the 5 nearest matching results
3. **What is metadata filtering?**
   - **Answer:** Combining similarity search with structured field conditions
4. **What does ANN stand for?**
   - **Answer:** Approximate Nearest Neighbor
5. **What generates the final answer in a RAG pipeline?**
   - **Answer:** The LLM (using chunks retrieved by the vector database)
