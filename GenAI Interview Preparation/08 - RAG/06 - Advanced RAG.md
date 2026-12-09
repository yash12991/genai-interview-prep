# Advanced RAG — Complete Deep Dive

![Advanced RAG: Multi-Stage Pipeline & Modern Architectures](./advanced-rag-diagram.svg)

> **Core Idea:** **Advanced RAG** is not a single algorithm—it is a modular toolkit of techniques (**query transformation, hybrid retrieval, routing, cross-encoder reranking, context optimization, evaluation, and security**) that fixes Naive RAG's failures in production.

---

## 1. Naive RAG vs Advanced RAG

| Dimension | Naive RAG | Advanced RAG |
| :--- | :--- | :--- |
| **Query Handling** | Direct raw query embedding | Rewriting, expansion, multi-query, decomposition, HyDE |
| **Retrieval** | Basic vector similarity | Hybrid (Dense + BM25), metadata filters, routing |
| **Ranking** | Fixed top-$k$ | Two-stage retrieval + **Cross-Encoder Reranking** |
| **Context** | Raw concatenated chunks | Deduplication, compression, parent-doc retrieval, ordering |
| **Evaluation & Safety** | Minimal | Retrieval + groundedness eval, ACLs, prompt-injection defense |

---

## 2. Query Understanding & Transformation

| Technique | How It Works | Best For |
| :--- | :--- | :--- |
| **Query Rewriting** | LLM rewrites vague user input into a crisp search query (preserving names/dates/IDs) | Conversational & noisy queries |
| **Query Expansion** | Adds domain synonyms (`reschedule`, `modify booking`) | Improving BM25/keyword recall |
| **Multi-Query** | Generates multiple query variants, searches all, merges & deduplicates | Ambiguous or multi-angle queries |
| **Query Decomposition** | Splits compound questions into independent sub-questions | Multi-part policy/fact questions |
| **HyDE** | LLM generates a hypothetical answer → embed *that* to search real docs | Bridging query–document phrasing gaps *(never treat hypothetical text as evidence!)* |

---

## 3. Advanced Retrieval & Routing

### A. Hybrid Search & Score Fusion
- **Weighted Score Fusion** *(requires normalized/calibrated scores)*:
  $$\text{Score}(d) = \alpha S_{\text{dense}}(d) + (1 - \alpha) S_{\text{sparse}}(d)$$
- **Reciprocal Rank Fusion (RRF)** *(rank-based, no score calibration needed)*:
  $$\text{RRF}(d) = \sum_{r \in R} \frac{1}{k_0 + \text{rank}_r(d)}$$

### B. Retrieval Routing
Not every question belongs in a vector database! A **router** directs queries to the right source:
- *Visiting hours / policies* → **Vector DB / Knowledge Base**
- *Appointment status / live fees / payments* → **Authorized SQL Database / Live API**

> **Interview Rule:** A vector database is **never** the source of truth for live transactional state.

---

## 4. Context Optimization

1. **Context Compression:** Strip filler/irrelevant sentences from retrieved chunks while keeping key facts.
2. **Redundancy Removal:** Deduplicate overlapping chunks.
3. **Context Ordering ("Lost in the Middle"):** Place the highest-priority evidence at the **beginning** or **end** of the context block where attention is strongest.
4. **Budget Management:** Ensure $T_{\text{input}} + T_{\text{output}} \le T_{\text{context}}$.

---

## 5. Four Modern Advanced RAG Patterns

| Pattern | Core Mechanism | Best Use Case |
| :--- | :--- | :--- |
| **Corrective RAG (CRAG)** | Grades retrieved chunks for relevance; rewrites/broadens search or abstains if weak | Preventing blind trust in bad retrieval |
| **Self-RAG** | Model self-reflects on whether retrieval is needed, whether docs are relevant, and whether claims are supported | High-precision grounded generation |
| **GraphRAG** | Extracts entities & relationships into a Knowledge Graph; traverses multi-hop links | Relationship-heavy / multi-hop queries (*"Which doctors work in departments offering..."*) |
| **Agentic RAG** | Agent dynamically picks tools (Vector, SQL, APIs), evaluates evidence, and iterates | Complex, multi-step, multi-source tasks |

---

## 6. Multimodal RAG, Caching & Freshness

- **Multimodal RAG:** Handles images, charts, tables, audio, and video (via OCR/captioning or shared multimodal embeddings).
- **Caching:** Query, embedding, retrieval, and LLM response caches cut cost & latency—always include **user/tenant permissions + doc version** in cache keys!
- **Time-Sensitive Data:** Use doc versioning, timestamps, incremental indexing, and live APIs for mutable facts.

---

## 7. Advanced RAG Security

1. **Prompt Injection in Retrieved Docs:** Treat retrieved chunks as **untrusted data**—never let document text override system rules or trigger unvalidated tools.
2. **Access-Control-Aware Retrieval:** Backend authenticates the user and builds trusted metadata/ACL filters (never trust client-supplied `tenant_id`).
3. **Grounded Generation + Backend Validation:** Instruct the model to cite sources and abstain when evidence is missing, and enforce all transactional rules (bookings, payments) in deterministic backend code.

---

## 8. Important Interview Questions (with Answers)

1. **What is Advanced RAG?**
   A multi-stage RAG architecture adding query transformation, hybrid retrieval, routing, cross-encoder reranking, context optimization, evaluation, and security controls.
2. **What are the limitations of Naive RAG?**
   Query–document wording mismatch, missed exact keywords, noisy top-$k$ chunks, stale data, and lack of retrieval/groundedness evaluation.
3. **What is query decomposition?**
   Breaking a multi-part question into smaller sub-queries, retrieving evidence for each, and synthesizing one final answer.
4. **What is HyDE?**
   Hypothetical Document Embeddings—generating a hypothetical answer with an LLM and embedding it to improve semantic search against real documents (without treating the hypothetical text as truth).
5. **Why use hybrid search?**
   It combines dense semantic search (meaning/synonyms) with sparse BM25 search (exact IDs, names, codes).
6. **What is retrieval routing?**
   Directing each query to the appropriate source—e.g., Vector DB for policies vs SQL/API for live appointment status.
7. **What is Corrective RAG (CRAG)?**
   Evaluating retrieved documents for relevance before generation and falling back to query rewriting or broader search if evidence is weak.
8. **What is Self-RAG?**
   A framework where the model reflects on whether retrieval is needed, whether retrieved evidence is relevant, and whether its output is supported.
9. **What is GraphRAG?**
   Using a knowledge graph of entities and relationships alongside/instead of flat chunks to answer multi-hop, relationship-heavy questions.
10. **What is Agentic RAG?**
    Using an agent to dynamically choose retrieval strategies/tools, evaluate evidence sufficiency, and iterate until it can answer reliably.
11. **How do you reduce hallucinations in Advanced RAG?**
    Combine hybrid retrieval, reranking, CRAG relevance grading, grounded prompts with citations, and deterministic backend validation.
12. **How would you design a production RAG system?**
    Build incremental ingestion (clean, chunk, metadata, ACLs), backend-authenticated hybrid retrieval + reranking, context optimization, grounded generation, caching with permission-aware keys, and continuous retrieval/answer evaluation.

---

## 9. Key Takeaway

**Advanced RAG** is about engineering the **entire** pipeline—understanding the query, routing to the right source, combining **hybrid search + reranking**, optimizing context, enforcing **backend security**, and evaluating every stage.

---

## 10. Self-Check Quiz

1. **A user asks a complex question involving three different policies. Which technique breaks it into smaller questions?**
   - **Answer:** Query decomposition
2. **Why is HyDE useful?**
   - **Answer:** It creates hypothetical text whose embedding helps retrieve real documents
3. **A query includes a policy question and an exact appointment ID. Which retrieval approach combines meaning and exact matching?**
   - **Answer:** Hybrid search
4. **A user asks whether their appointment is confirmed. Which source should the application use?**
   - **Answer:** The authorized live appointment database or API
5. **What does Corrective RAG do?**
   - **Answer:** Evaluates retrieved evidence and corrects/broadens weak retrieval
6. **What makes GraphRAG useful?**
   - **Answer:** It represents entities and their relationships for multi-hop reasoning
7. **Why do we need context compression?**
   - **Answer:** To remove irrelevant or repetitive text while preserving key evidence
8. **What is the safest way to enforce document access permissions?**
   - **Answer:** Enforce permissions in the trusted backend
9. **What is Agentic RAG?**
   - **Answer:** An agent that dynamically selects retrieval strategies and tools
10. **Can a reranker recover a relevant document that the first-stage retriever never returned?**
    - **Answer:** No
