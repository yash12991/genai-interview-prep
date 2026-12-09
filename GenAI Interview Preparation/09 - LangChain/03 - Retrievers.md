# Retrievers (Deep Dive)

![LangChain Retrievers: Strategies, Hybrid Search & LCEL RAG Chain](./retrievers-diagram.svg)

> **Core Idea:** A **Retriever** takes a natural-language query via `.invoke(query)` and returns relevant `Document` objects from a knowledge source (Vector DB, BM25, or Hybrid Ensemble). It **retrieves** evidence—the **LLM** generates the answer.

---

## 1. Vector Store vs Retriever

| Vector Store | Retriever |
| :--- | :--- |
| Stores and indexes embeddings | Accepts a query string & returns `Document`s |
| Runs low-level similarity math | Configures search strategy (`similarity`, `mmr`, `filter`) |
| Ex: FAISS, Pinecone, ChromaDB | Ex: `vector_store.as_retriever()`, `BM25Retriever` |

*(A retriever does not even require a vector database—it can wrap keyword search, SQL, or web APIs.)*

---

## 2. Vector Store Retrieval Strategies

```python
from langchain_chroma import Chroma

vector_store = Chroma(
    collection_name="hospital_documents",
    embedding_function=embeddings,
    persist_directory="./chroma_db"
)
```

### A. Standard Similarity Search
```python
retriever = vector_store.as_retriever(
    search_type="similarity",
    search_kwargs={"k": 3}
)
docs = retriever.invoke("What are cardiology timings?")
```

### B. Maximum Marginal Relevance (MMR)
Balances **relevance to the query** and **diversity among selected chunks**—preventing 3 near-duplicate chunks from crowding out other useful context:
```python
retriever = vector_store.as_retriever(
    search_type="mmr",
    search_kwargs={"k": 3, "fetch_k": 10, "lambda_mult": 0.5}
)
```
- `fetch_k`: Initial candidate pool size.
- `lambda_mult` ($0 \to 1$): Closer to `1` favors relevance; closer to `0` favors diversity.

### C. Similarity Score Threshold & Metadata Filtering
```python
retriever = vector_store.as_retriever(
    search_type="similarity_score_threshold",
    search_kwargs={
        "score_threshold": 0.7,
        "k": 5,
        "filter": {"department": "Cardiology"}
    }
)
```
> **Security Rule:** Backend authorization must build access-control `filter`s from the authenticated user's permissions—never trust client-supplied tenant/role filters.

---

## 3. Specialized LangChain Retrievers

| Retriever | Mechanism | Best For |
| :--- | :--- | :--- |
| **`BM25Retriever`** | Lexical keyword matching (`rank_bm25`) | Exact IDs (`REF-102`), names, error codes |
| **`MultiQueryRetriever`** | LLM generates alternative query phrasings & merges results | Bridging query–document wording gaps |
| **`ContextualCompressionRetriever`** | Compresses/filters retrieved docs to relevant lines | Removing noise from long chunks |
| **`SelfQueryRetriever`** | Translates natural language into semantic query + metadata filters | Queries with dates/attributes (*"policies after Jan 2026"*) |
| **`EnsembleRetriever`** | Combines BM25 + Dense Vector search via RRF | **Hybrid Retrieval** (meaning + exact terms) |

---

## 4. Retriever vs Reranker

`100,000 Docs` → **Retriever** *(fast candidate discovery → Top 50)* → **Reranker** *(deep Cross-Encoder scoring → Top 5)* → **LLM**

*(Remember: a reranker cannot recover a document that the initial retriever missed.)*

---

## 5. Complete LCEL RAG Chain

```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

prompt = ChatPromptTemplate.from_template("""
Answer using only the provided context.
If the answer is unavailable, say you do not have enough information.

Context:
{context}

Question:
{question}
""")

def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

rag_chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | model
    | StrOutputParser()
)

answer = rag_chain.invoke("What are cardiology consultation timings?")
print(answer)
```

---

## 6. Important Interview Questions (with Answers)

1. **What is a retriever in LangChain?**
   A Runnable component that takes a query string and returns relevant `Document` objects from a knowledge source.
2. **What is the difference between a vector store and a retriever?**
   A vector store stores/indexes vectors; a retriever wraps a search source (vector store, BM25, or hybrid) with retrieval strategies like `mmr` or `score_threshold`.
3. **What is MMR (Maximum Marginal Relevance)?**
   A retrieval strategy that balances query relevance with result diversity (`lambda_mult`) to avoid returning near-duplicate chunks.
4. **What is `BM25Retriever`?**
   A lexical keyword-based retriever ideal for exact identifiers, policy codes, and names.
5. **What is `MultiQueryRetriever`?**
   Uses an LLM to generate multiple rephrasings of a user query, searches each, and merges the results for higher recall.
6. **What is `ContextualCompressionRetriever`?**
   Compresses or filters retrieved documents down to only the passages relevant to the query.
7. **What is `SelfQueryRetriever`?**
   Uses an LLM to parse a natural-language query into both a semantic search string and structured metadata filters.
8. **What is an `EnsembleRetriever`?**
   Combines multiple retrievers (e.g., BM25 + Dense Vector) using Reciprocal Rank Fusion (RRF) for hybrid search.
9. **What is the difference between a retriever and a reranker?**
   A retriever discovers initial candidate documents at scale; a reranker reorders those candidates by pairwise relevance.

---

## 7. Key Takeaway

Convert vector stores via **`as_retriever()`**, use **MMR** for diversity, **score thresholds** to block weak matches, **BM25 + Ensemble** for hybrid search, and connect them cleanly into **`rag_chain = {"context": retriever | format_docs, "question": RunnablePassthrough()} | prompt | model | StrOutputParser()`**.

---

## 8. Self-Check Quiz

1. **What is the main responsibility of a retriever?**
   - **Answer:** Retrieve relevant documents for a query
2. **Which method converts a vector store into a retriever?**
   - **Answer:** `as_retriever()`
3. **What does MMR balance?**
   - **Answer:** Relevance to the query and diversity among results
4. **What is BM25 particularly useful for?**
   - **Answer:** Exact keyword and identifier matching
5. **What does `MultiQueryRetriever` do?**
   - **Answer:** Generates alternative queries and combines retrieved results
6. **What does Contextual Compression do?**
   - **Answer:** Keeps only the relevant parts of retrieved documents
7. **What is hybrid retrieval?**
   - **Answer:** Combining lexical (BM25) and semantic (vector) retrieval
8. **What is the difference between a retriever and a reranker?**
   - **Answer:** Retriever finds initial candidates; reranker reorders them
