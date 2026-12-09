# LangChain Models, Chat Models & Components

![LangChain Models, Chat Models, Message Types & Runnables](./langchain-models-diagram.svg)

> **Core Idea:** LangChain standardizes how your app talks to LLM providers (**OpenAI, Gemini, Anthropic, Groq**) via **Chat Models**, structured **Message Types** (`SystemMessage`, `HumanMessage`, `AIMessage`, `ToolMessage`), and the unified **Runnable** interface (`invoke`, `stream`, `batch`).

---

## 1. `LLM` vs `ChatModel` vs `EmbeddingModel`

| Component | Input → Output | Use Case |
| :--- | :--- | :--- |
| **`LLM` Interface** | `str` → `str` | Legacy text-completion models |
| **`ChatModel` Interface** | `list[BaseMessage]` → `AIMessage` | Modern conversational & tool-calling models (`ChatOpenAI`, `ChatGroq`) |
| **`EmbeddingModel`** | `str` / `list[str]` → `list[float]` | Semantic vectors for RAG retrieval (`OpenAIEmbeddings`) |

> **Interview Nuance:** A Chat Model *is* an LLM in ML terms—this distinction describes LangChain's **API interface** (string-in/string-out vs structured role messages).

---

## 2. Four Core Message Types

```python
from langchain_core.messages import SystemMessage, HumanMessage

messages = [
    SystemMessage(content="You are a helpful hospital assistant."),
    HumanMessage(content="What are the hospital timings?")
]
response = model.invoke(messages)
print(response.content)
```

| Message Type | Role |
| :--- | :--- |
| **`SystemMessage`** | High-level rules, persona, and constraints |
| **`HumanMessage`** | User's prompt or follow-up message |
| **`AIMessage`** | Model's generated reply (holds `.content`, `.usage_metadata`, `.response_metadata`, `.tool_calls`) |
| **`ToolMessage`** | Result returned to the model after backend executes a tool call |

---

## 3. Multi-Provider Setup & `init_chat_model`

Install only the provider packages you need (`langchain-core` holds shared abstractions):
```bash
pip install langchain langchain-openai langchain-google-genai langchain-groq
```

### Provider-Specific Clients
```python
from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq

openai_llm = ChatOpenAI(model="gpt-4.1-mini", temperature=0.3)
gemini_llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3)
groq_llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.3)
```

### Unified `init_chat_model()`
Switch providers via config without rewriting imports everywhere:
```python
from langchain.chat_models import init_chat_model

model = init_chat_model("gpt-4.1-mini", model_provider="openai", temperature=0.3)
response = model.invoke("Explain vector databases.")
print(response.content)
```
*(Note: Switching providers keeps your chain structure intact, though provider-specific parameters, structured output quirks, and tool-calling behavior may still need testing.)*

---

## 4. Runnable Execution Methods: `invoke`, `stream`, `batch`

Every LangChain `ChatModel` implements the **Runnable** interface:

| Method | Behavior | Return Type |
| :--- | :--- | :--- |
| **`invoke(input)`** | Runs one input synchronously and waits for completion | `AIMessage` |
| **`stream(input)`** | Yields incremental chunks as they arrive (great for chat UX) | Iterator of `AIMessageChunk` |
| **`batch([inputs])`** | Processes a list of independent inputs (often concurrently) | `list[AIMessage]` |

```python
# Streaming example
for chunk in model.stream("Explain how transformers work."):
    print(chunk.content, end="", flush=True)

# Batch example
responses = model.batch(["What is RAG?", "What are embeddings?"])
```

---

## 5. Important Interview Questions (with Answers)

1. **What is the difference between an LLM and a Chat Model in LangChain?**
   The `LLM` interface takes a plain string and returns a string completion; `ChatModel` takes structured role messages (`SystemMessage`, `HumanMessage`) and returns an `AIMessage`.
2. **What are `SystemMessage`, `HumanMessage`, `AIMessage`, and `ToolMessage`?**
   They represent system instructions, user inputs, AI responses, and executed tool results respectively.
3. **What does `model.invoke()` return for a Chat Model?**
   An `AIMessage` object containing `.content`, `.usage_metadata`, `.response_metadata`, and `.tool_calls` (not a raw string).
4. **What is the difference between `invoke()`, `stream()`, and `batch()`?**
   `invoke()` runs one request to completion; `stream()` yields incremental chunks for low-TTFT UIs; `batch()` processes multiple inputs together.
5. **Can we switch from OpenAI to Gemini or Groq in LangChain?**
   Yes—via provider integrations or `init_chat_model()`, though provider-specific parameters and tool/structured-output behavior should still be tested.
6. **What is the difference between a Chat Model and an Embedding Model?**
   A Chat Model generates language responses; an Embedding Model converts text into dense numerical vectors for semantic search.

---

## 6. Key Takeaway

**Chat Models** (`ChatOpenAI`, `ChatGoogleGenerativeAI`, `ChatGroq`, or `init_chat_model`) standardize multi-provider LLM calls around **typed messages** and the **Runnable** methods (`invoke`, `stream`, `batch`).

---

## 7. Self-Check Quiz

1. **What does a LangChain Chat Model generally accept?**
   - **Answer:** Structured messages (`SystemMessage`, `HumanMessage`, etc.)
2. **Which message represents the user's input?**
   - **Answer:** `HumanMessage`
3. **What does `model.invoke()` return for a Chat Model?**
   - **Answer:** An `AIMessage` object
4. **Which method provides incremental output?**
   - **Answer:** `stream()`
5. **What is the purpose of `batch()`?**
   - **Answer:** Process multiple independent inputs
6. **Which component converts text into vectors?**
   - **Answer:** Embedding Model
7. **What does `ChatOpenAI` represent?**
   - **Answer:** LangChain's OpenAI chat-model integration
8. **Can LangChain switch between model providers without changing anything at all?**
   - **Answer:** The common workflow stays similar, but provider-specific parameters and capabilities may still need adjustments
