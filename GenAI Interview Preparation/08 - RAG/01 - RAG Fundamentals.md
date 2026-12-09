# RAG Fundamentals — Retrieval-Augmented Generation

![RAG Fundamentals: Two-Phase Architecture](./rag-fundamentals-diagram.svg)

> **Core Idea:** **RAG (Retrieval-Augmented Generation)** improves LLM accuracy by **retrieving** relevant information from external sources, **augmenting** the prompt with that context, and having the LLM **generate** a grounded answer—without retraining the model.

---

## 1. What is RAG & Why Do We Need It?

Standalone LLMs have four major limitations:
1. They lack **private/proprietary** data (e.g., your hospital's internal policies).
2. Their training knowledge has a **cutoff date** and becomes outdated.
3. They cannot track **frequently changing** facts (e.g., monthly consultation fees).
4. When information is missing, they may **hallucinate** confident-sounding wrong answers.

| Term | Meaning |
| :--- | :--- |
| **Retrieval** | Search external knowledge for relevant document chunks |
| **Augmented** | Inject those retrieved chunks into the LLM prompt context |
| **Generation** | LLM generates an answer grounded in the supplied context |

---

## 2. Two-Phase RAG Architecture

### Phase 1: Offline Indexing / Ingestion (Before Queries Arrive)
1. **Data Sources:** PDFs, DOCX, websites, FAQs, databases.
2. **Document Loading:** Extract clean readable text.
3. **Chunking:** Split large documents into smaller, focused chunks.
4. **Embedding Generation:** Convert each chunk into a dense vector.
5. **Vector Storage:** Store vectors + text + metadata in a Vector DB (FAISS, Pinecone, ChromaDB).

### Phase 2: Online Retrieval & Generation (At Query Time)
1. **User Query:** *"What is the cardiology consultation fee?"*
2. **Query Embedding:** Convert the query using the **same compatible embedding model** *(do not re-embed all stored docs)*.
3. **Similarity Search:** Retrieve top-$k$ matching chunks (`"Cardiology consultation fee is ₹800."`).
4. **Context Augmentation:** Combine `System Rules + Retrieved Context + User Question` into the prompt.
5. **Generation:** LLM produces a grounded answer.

> **Important:** RAG does **not** update or retrain the LLM's weights.

---

## 3. Normal LLM vs RAG vs Fine-Tuning vs Long Context

### RAG vs Fine-Tuning
| Feature | RAG | Fine-Tuning |
| :--- | :--- | :--- |
| **Mechanism** | Retrieves external context at inference | Trains model further (updates weights / PEFT) |
| **Best For** | Dynamic, private, verifiable facts | Teaching style, tone, format, domain patterns |
| **Knowledge Updates** | Re-index updated documents | Requires new training run |
| **Citations / Sources** | Easy to cite retrieved chunks | Does not inherently cite sources |

### RAG vs Long Context Window
Even with 100k–1M+ token context windows, RAG remains essential because:
- You don't pay token cost/latency to send every document on every request.
- You can search knowledge bases far larger than any context window.
- Sending only relevant chunks avoids noisy distraction ("Lost in the Middle").

---

## 4. Types of RAG

1. **Naive RAG:** `Document → Chunk → Embed → Top-K Retrieve → LLM Generate`.
2. **Advanced RAG:** Adds query rewriting, **hybrid search** (BM25 + vector), metadata filtering, **reranking**, and context compression.
3. **Modular RAG:** Composable, swappable pipeline modules (routing, multi-retrievers, validators, agentic loops).

---

## 5. Where RAG Can Fail (and Fixes)

| Failure Mode | Cause | Fix |
| :--- | :--- | :--- |
| **Poor Chunking** | Splits sentences/tables awkwardly | Use recursive/semantic chunking + overlap |
| **Embedding Mismatch** | Different models for docs vs query | Enforce consistent embedding model |
| **Poor Retrieval** | Misses exact keywords or synonyms | Use Hybrid Search (BM25 + Vector) + metadata filters |
| **Noisy Context** | Irrelevant chunks in top-$k$ | Add a Cross-Encoder **Reranker** |
| **Stale Data** | Old records not deleted/updated | Sync/upsert & delete stale vectors |
| **Hallucination** | LLM ignores context or guesses | Grounding prompts + backend validation |

> **Critical Interview Point:** RAG **reduces** hallucinations, **but does not eliminate them**. Critical operations (e.g., appointment booking, payments) must still be validated by backend code and authoritative databases.

---

## 6. Important Interview Questions (with Answers)

1. **What is RAG?**
   Retrieval-Augmented Generation—retrieving relevant external chunks and injecting them into the prompt context so the LLM generates grounded answers.
2. **What are the two main phases of RAG?**
   Offline **Indexing/Ingestion** (load, chunk, embed, store) and Online **Retrieval-Generation** (embed query, search, augment prompt, generate).
3. **Why do we need RAG?**
   To give LLMs access to private, up-to-date, and citable knowledge without retraining.
4. **Does RAG fine-tune the LLM?**
   No—RAG supplies context at inference time without changing model parameters.
5. **Does RAG eliminate hallucinations?**
   No—retrieval can miss or fetch noisy chunks, and the LLM can still misinterpret context.
6. **What is the difference between indexing and retrieval?**
   Indexing processes and stores document embeddings ahead of time; retrieval searches those stored vectors when a user asks a question.
7. **Can RAG work without a vector database?**
   Yes—retrieval can use keyword search (BM25/Elasticsearch), SQL databases, or web APIs.

---

## 7. Key Takeaways

- **RAG** = **Retrieval** (find chunks) + **Augmentation** (add to prompt) + **Generation** (LLM reply).
- Document embeddings are created during **indexing**, not on every query.
- **RAG** is best for changing/private facts; **Fine-Tuning** is best for style/behavior.
- **RAG reduces hallucinations** but still requires **validation and guardrails** in production.

---

## 8. Self-Check Quiz

1. **What does RAG stand for?**
   - **Answer:** Retrieval-Augmented Generation
2. **When are document embeddings generally created?**
   - **Answer:** During offline indexing
3. **Does RAG update the LLM's weights?**
   - **Answer:** No
4. **What happens during augmentation?**
   - **Answer:** Retrieved context is added to the prompt
5. **Does RAG completely eliminate hallucinations?**
   - **Answer:** No
