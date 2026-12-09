# Prompt Templates and ChatPromptTemplate

![LangChain PromptTemplate, ChatPromptTemplate & MessagesPlaceholder](./langchain-prompt-templates-diagram.svg)

> **Core Idea:** LangChain prompt templates separate **static instructions** from **dynamic runtime variables** (`{question}`, `{context}`, `MessagesPlaceholder`)—enabling reusable, consistent, and composable prompts across **LCEL** chains.

---

## 1. `PromptTemplate` vs `ChatPromptTemplate`

| Feature | `PromptTemplate` | `ChatPromptTemplate` |
| :--- | :--- | :--- |
| **Output** | Single formatted text string | Structured list of role messages (`system`, `human`, `ai`) |
| **Best For** | Simple text-completion prompts | Conversational chat models (`ChatOpenAI`, `ChatGroq`, etc.) |
| **Formatting Method** | `.format(...)` → `str` | `.format_messages(...)` → `list[BaseMessage]` |

```python
from langchain_core.prompts import PromptTemplate, ChatPromptTemplate

# 1. Text PromptTemplate
text_prompt = PromptTemplate.from_template(
    "You are a {role}. Explain {topic} to a {audience} in simple English."
)
print(text_prompt.input_variables)  # ['audience', 'role', 'topic']

# 2. Structured ChatPromptTemplate
chat_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful GenAI tutor."),
    ("human", "Explain {topic} in simple English.")
])
```

---

## 2. `MessagesPlaceholder` (Injecting Conversation History)

`MessagesPlaceholder` inserts a variable-length list of `HumanMessage` / `AIMessage` objects into a `ChatPromptTemplate`:

```python
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import HumanMessage, AIMessage

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful GenAI tutor."),
    MessagesPlaceholder(variable_name="history", optional=True),
    ("human", "{question}")
])

history = [
    HumanMessage(content="What is RAG?"),
    AIMessage(content="RAG retrieves external information and uses it to generate answers.")
]

messages = prompt.format_messages(history=history, question="What are its advantages?")
```

> **Important Distinction:** `MessagesPlaceholder` does **not** store conversation history automatically—your application or checkpointer must store and pass the message list.

---

## 3. Partial Variables (`.partial()`)

Pre-fill fixed values (such as hospital name or assistant role) so callers only supply runtime variables:

```python
prompt = PromptTemplate.from_template(
    "You are an assistant for {hospital}. Answer: {question}"
)
fixed_prompt = prompt.partial(hospital="Savita Hospital")

result = fixed_prompt.format(question="What are your timings?")
```

---

## 4. `format()` vs `format_messages()` vs `invoke()`

| Method | Purpose | Return Value | Calls LLM? |
| :--- | :--- | :--- | :--- |
| **`format()`** | Formats template | `str` (for `PromptTemplate`) | No |
| **`format_messages()`** | Formats chat template | `list[BaseMessage]` | No |
| **`invoke()`** | Executes prompt as a Runnable | `PromptValue` (has `.to_messages()`) | **No** (only prepares the prompt) |

### Connecting with an LLM via LCEL
```python
from langchain_openai import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser

model = ChatOpenAI(model="gpt-4.1-mini")
chain = chat_prompt | model | StrOutputParser()

response = chain.invoke({"topic": "Vector Databases"})
print(response)
```

---

## 5. Prompt Injection & Security Best Practices

Prompt templates organize text cleanly, **but they are not a security boundary**:
1. Keep system instructions separate from user/retrieved inputs.
2. Treat user messages and retrieved RAG documents as **untrusted data**.
3. Never rely on the LLM alone for authorization—enforce user permissions and business rules in backend code.
4. Apply access-control filters *before* retrieving private documents.

---

## 6. Important Interview Questions (with Answers)

1. **What is a Prompt Template in LangChain?**
   A reusable blueprint with `{placeholders}` populated dynamically at runtime—improving reusability, consistency, and maintainability.
2. **What is the difference between `PromptTemplate` and `ChatPromptTemplate`?**
   `PromptTemplate` outputs a single string; `ChatPromptTemplate` outputs role-structured chat messages (`system`, `human`, `ai`).
3. **What is `MessagesPlaceholder`?**
   A placeholder inside `ChatPromptTemplate` that injects a list of existing chat messages (e.g., conversation history).
4. **Does `MessagesPlaceholder` store chat history?**
   No—it only reserves a slot in the prompt; your app must persist and pass the history.
5. **What are partial variables?**
   Template variables pre-filled via `.partial()` so they don't need to be passed on every call.
6. **What is the difference between `format()` and `invoke()`?**
   `format()` returns a formatted string; `invoke()` runs the prompt Runnable and returns a `PromptValue` (and neither calls the LLM by itself).
7. **Are prompt templates secure against prompt injection?**
   No—templates only format inputs. Untrusted inputs must still be isolated, validated, and gated by backend authorization.

---

## 7. Key Takeaway

Use **`ChatPromptTemplate`** with **`MessagesPlaceholder`** and **`.partial()`** to build clean, reusable conversational prompts—and remember that **`prompt.invoke()` only formats the prompt** while **backend code owns security**.

---

## 8. Self-Check Quiz

1. **What is a Prompt Template?**
   - **Answer:** A reusable prompt blueprint with dynamic placeholders
2. **Which class creates structured chat messages?**
   - **Answer:** `ChatPromptTemplate`
3. **What does `MessagesPlaceholder` do?**
   - **Answer:** Inserts a list of existing messages (like chat history) into a chat prompt
4. **Does `MessagesPlaceholder` automatically manage conversation history?**
   - **Answer:** No
5. **What are partial variables?**
   - **Answer:** Variables pre-filled with fixed values via `.partial()`
6. **What does `prompt.invoke()` do?**
   - **Answer:** Prepares and returns a `PromptValue` (does not call the LLM)
7. **Which method directly formats a `PromptTemplate` into a string?**
   - **Answer:** `format()`
8. **Do prompt templates prevent prompt injection?**
   - **Answer:** No—backend authorization and input handling are still required
