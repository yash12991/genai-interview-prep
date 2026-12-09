# Embedding Models

![Embedding Models: Semantic Space & RAG Pipeline](./embedding-models-diagram.svg)

> **Core Idea:** An **embedding model** converts text into dense numerical vectors that capture **semantic meaning**, placing texts with similar meanings close together in vector space.

---

## 1. What is an Embedding?

An **embedding** is a list of floating-point numbers (a vector) representing a word, sentence, or document in a learned numerical space.

### Conceptual Example
- **Sentence A:** `"How do I reset my password?"` → `[0.82, 0.21, 0.65]`
- **Sentence B:** `"I forgot my password. How can I change it?"` → `[0.79, 0.24, 0.68]`

Even though the wording differs, their meanings are very similar—so their vectors lie close together.

---

## 2. What is an Embedding Model?

An **embedding model** maps variable-length text into fixed-size **dense numerical vectors** so computers can compare meaning mathematically (e.g., via cosine similarity).

### Popular Examples
- **OpenAI:** `text-embedding-3-small`, `text-embedding-3-large`
- **Open-Source:** Sentence-BERT (`all-MiniLM-L6-v2`), **BGE**, **E5**
- **Gemini:** `text-embedding-004`

### Common Applications
- Semantic search & **RAG** (Retrieval-Augmented Generation)
- Recommendation systems
- Document clustering & deduplication
- Anomaly / duplicate detection

---

## 3. Token Embeddings vs Text Embeddings (Important Distinction)

| Aspect | Token Embeddings (Inside an LLM) | Text Embeddings (Standalone Models) |
| :--- | :--- | :--- |
| **Granularity** | One vector **per token ID** | One vector **per sentence / chunk / document** |
| **Where Used** | First layer inside an LLM before Transformer blocks | Semantic search, vector databases, RAG |
| **Next Step** | Refined by self-attention into contextual representations | Stored in a Vector DB & compared via similarity |

```text
Token Embedding: "I love AI" → Tokenizer → [ID1, ID2, ID3] → 3 vectors → Transformer
Text Embedding:  "How do I reset my password?" → Embedding Model → [0.82, 0.21, 0.65, ...]
```

---

## 4. How Embeddings Work in RAG

### A. Document Preparation (Offline Indexing)
1. Collect documents (e.g., hospital policies & doctor schedules).
2. Split documents into manageable chunks.
3. Pass chunks through an **embedding model** to get vectors.
4. Store vectors + original text + metadata in a **Vector Database**.

### B. Query Retrieval (Online Inference)
1. User asks: *"How can I book an appointment with a doctor?"*
2. Pass the query through the **same compatible embedding model** to get a query vector.
3. Run similarity search in the Vector DB to retrieve the top-$k$ matching chunks.
4. Pass retrieved chunks + user query to the **LLM** to generate a grounded answer.

> **Crucial Rule:** Always use the **same compatible embedding model** (and dimension) for both document indexing and query embedding. If you switch embedding models, you must **re-embed** all stored documents.

---

## 5. Important Terms

| Term | Meaning |
| :--- | :--- |
| **Dense Vector** | Vector where most/all elements are non-zero floating-point numbers |
| **Semantic Similarity** | Closeness in meaning rather than exact keyword overlap |
| **Embedding Dimension** | Length of the vector (e.g., 384, 768, 1536, 3072—varies by model) |
| **Contextual Embedding** | Token representation shaped by surrounding context inside a Transformer |
| **Text Embedding** | Single vector summarizing a whole sentence, paragraph, or chunk |

---

## 6. Embedding Model vs LLM

| Feature | Embedding Model | LLM |
| :--- | :--- | :--- |
| **Primary Job** | Converts text → numerical vectors | Processes & generates language |
| **Typical Output** | Fixed-size vector | Text, JSON, code, or tool calls |
| **Role in RAG** | **Retrieves** relevant chunks | **Generates** the final answer from retrieved context |

---

## 7. Important Interview Questions (with Answers)

1. **What is an embedding model?**
   A model that converts text into dense numerical vectors capturing semantic meaning so texts can be compared mathematically.
2. **Why are embeddings used in RAG?**
   Because users phrase questions differently from source documents; embeddings enable **semantic search** even when exact keywords don't match.
3. **What is the difference between token embeddings and text embeddings?**
   Token embeddings map individual token IDs inside an LLM; text embeddings map an entire sentence or chunk into a single vector for retrieval.
4. **What is embedding dimension?**
   The number of numerical values in each embedding vector (e.g., 1536), determined by the embedding model.
5. **What happens if you change the embedding model in an existing RAG system?**
   Existing document vectors become incompatible with new query vectors—you must re-embed all documents and rebuild the vector index.
6. **Are embeddings always accurate representations of meaning?**
   No. Quality depends on model training, domain, chunking, and configuration—and high vector similarity does not guarantee factual equivalence (e.g., antonyms or negated statements can still look similar).

---

## 8. Key Takeaway

**Embedding models** turn text into semantic vectors so **RAG** can retrieve relevant context by meaning—while the **LLM** uses that retrieved context to generate the final answer.

---

## 9. Self-Check Quiz

1. **What is the primary purpose of an embedding model?**
   - **Answer:** Convert text into dense numerical vectors capturing semantic meaning
2. **Which embeddings are commonly used for semantic search in RAG?**
   - **Answer:** Text embeddings
3. **What should generally happen when changing the embedding model?**
   - **Answer:** Regenerate (re-embed) all stored document embeddings
4. **Does a similar embedding guarantee that two statements are factually equivalent?**
   - **Answer:** No
