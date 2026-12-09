# LangChain Fundamentals

![LangChain Fundamentals: Architecture, LCEL & Ecosystem](./langchain-fundamentals-diagram.svg)

> **Core Idea:** **LangChain** is an open-source orchestration framework that connects LLMs, prompt templates, document loaders, splitters, embeddings, vector stores, retrievers, tools, and output parsers into modular workflows using **LCEL** (`|`). It **orchestrates** components—it does not replace the LLM or make the model smarter.

---

## 1. Why Do We Need LangChain?

Without a framework, building a RAG chatbot requires writing custom glue code for every provider API, prompt formatting, document chunking, vector retrieval, and output parsing.

LangChain helps with:
1. **Integration:** Unified interfaces across OpenAI, Gemini, Anthropic, Groq, FAISS, Pinecone, ChromaDB, etc.
2. **Reusability:** Reusable prompts, retrievers, and chains.
3. **Abstraction:** Swap LLM providers or vector stores with minimal code changes.
4. **Workflow Composition:** Chain steps cleanly via **LCEL**.

---

## 2. Core Components

| Component | Responsibility |
| :--- | :--- |
| **Chat Models / LLMs** | Standardized interface to call OpenAI, Gemini, Claude, Groq |
| **Prompts** | `PromptTemplate`, `ChatPromptTemplate`, `MessagesPlaceholder` |
| **Document Loaders** | Load PDFs, DOCX, HTML, CSV, DBs into `Document` objects |
| **Text Splitters** | Chunk large documents (`RecursiveCharacterTextSplitter`) |
| **Embeddings** | Generate vector representations |
| **Vector Stores** | Store and search embeddings (FAISS, Chroma, Pinecone) |
| **Retrievers** | Unified `.invoke(query)` interface returning relevant documents |
| **Output Parsers** | Convert model messages into strings, JSON, or Pydantic objects |
| **Tools** | Connect external functions and APIs |
| **Runnables / LCEL** | Declarative composition with `|` (`invoke`, `stream`, `batch`) |

---

## 3. LangChain in a RAG Pipeline

- **Phase A (Indexing):** `Documents` → `Document Loader` → `Text Splitter` → `Embedding Model` → `Vector Store`
- **Phase B (Query):** `User Question` → `Retriever` → `Prompt Template (+ Context)` → `Chat Model` → `Output Parser` → `Answer`

> **Vector Store vs Retriever:** A **vector store** stores and searches embeddings; a **retriever** is a higher-level interface that accepts a query string and returns relevant `Document` objects (backed by a vector store, BM25, or hybrid search).

---

## 4. LangChain vs LangGraph vs LangSmith

| Product | Core Responsibility |
| :--- | :--- |
| **LangChain** | Reusable LLM components, RAG integrations, and linear/LCEL chains |
| **LangGraph** | Stateful, graph-based orchestration (nodes, edges, loops, persistence) for complex agents |
| **LangSmith** | Tracing, datasets, evaluators, and production monitoring |

*(Memory aid: **LangChain** = Components · **LangGraph** = Stateful Control Flow · **LangSmith** = Observability & Evals. LangGraph can also be used independently of LangChain.)*

---

## 5. First LCEL Application (`prompt | model | parser`)

```bash
pip install langchain langchain-openai
export OPENAI_API_KEY="your_api_key"
```

```python
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

model = ChatOpenAI(model="gpt-4.1-mini")

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful GenAI tutor."),
    ("human", "{question}")
])

parser = StrOutputParser()

# Compose with LCEL pipe operator
chain = prompt | model | parser

response = chain.invoke({"question": "Explain RAG in simple words."})
print(response)
```

---

## 6. Limitations & When to Avoid LangChain

- **Abstraction overhead:** Overkill for a single simple API call (use the provider SDK directly).
- **Debugging complexity:** Deeply nested chains can obscure prompts/payloads (use LangSmith or logging).
- **Rapid version changes:** Older tutorials often use deprecated APIs.
- **Less low-level control:** Provider-specific features are sometimes cleaner in native SDKs.

---

## 7. Important Interview Questions (with Answers)

1. **What is LangChain?**
   An open-source framework providing reusable components and abstractions to build LLM-powered applications (chatbots, RAG, tool-use workflows).
2. **Does LangChain replace OpenAI or Gemini?**
   No—OpenAI and Gemini provide the models/APIs; LangChain orchestrates calls to them alongside prompts, retrievers, and parsers.
3. **What is LCEL?**
   LangChain Expression Language—a declarative way to compose runnable components into pipelines using `|` (e.g., `prompt | model | parser`).
4. **What is the difference between a vector store and a retriever?**
   A vector store handles vector storage and similarity math; a retriever exposes a uniform query interface returning documents (and can wrap vector stores, BM25, or hybrid search).
5. **What is the difference between LangChain and LangGraph?**
   LangChain focuses on components and composable chains; LangGraph focuses on stateful, cyclic graph orchestration for multi-step agents.
6. **What is the difference between LangChain and LangSmith?**
   LangChain builds the app; LangSmith traces, tests, evaluates, and monitors it.
7. **Does LangChain make an LLM smarter?**
   No—it organizes application structure and context; model intelligence comes from the underlying LLM.
8. **When would you avoid LangChain?**
   For a single straightforward LLM call or when needing tight control over provider-specific API features—where direct SDKs are simpler and lighter.

---

## 8. Key Takeaway

**LangChain** connects **Prompts, Models, Retrievers, Vector Stores, Tools, and Parsers** via **LCEL (`|`)**—while **LangGraph** handles stateful agent loops and **LangSmith** handles tracing and evaluation.

---

## 9. Self-Check Quiz

1. **What is the main purpose of LangChain?**
   - **Answer:** Connect and orchestrate LLM application components
2. **Which component divides a large PDF into smaller chunks?**
   - **Answer:** Text Splitter
3. **What is the responsibility of a retriever?**
   - **Answer:** Retrieve relevant documents for a query
4. **What does LCEL stand for?**
   - **Answer:** LangChain Expression Language
5. **What does the pipe operator (`|`) do in an LCEL chain?**
   - **Answer:** Connects runnable components into a sequential pipeline
6. **Which product is focused on stateful graph-based agent orchestration?**
   - **Answer:** LangGraph
7. **Which product helps inspect traces and evaluate LLM applications?**
   - **Answer:** LangSmith
8. **Does LangChain itself make an LLM more intelligent?**
   - **Answer:** No
