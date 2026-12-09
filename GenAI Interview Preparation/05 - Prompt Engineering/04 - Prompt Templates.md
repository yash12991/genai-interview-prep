# Prompt Templates

![Prompt Templates: Static + Dynamic Composition & LCEL](./prompt-templates-diagram.svg)

> **Core Idea:** A **Prompt Template** is a reusable prompt structure containing static instructions and dynamic `{placeholders}` that are populated at runtime—making LLM applications scalable, consistent, and maintainable.

---

## 1. What is a Prompt Template?

Instead of hardcoding prompts for every user request, we define a reusable template with placeholders:

```python
template = """
You are a helpful hospital assistant.
Answer the following question in simple English:
{question}
"""
prompt = template.format(question="How can I book an appointment?")
```

### Why Prompt Templates Matter
1. **Reusability:** One template serves thousands of requests.
2. **Consistency:** Shared rules, tone, and constraints across every call.
3. **Maintainability:** Update instructions in one place instead of dozens of strings.
4. **Separation of Concerns:** Cleanly separates static instructions from dynamic user/RAG data.

---

## 2. Static vs Dynamic Anatomy

| Component | Type | Examples |
| :--- | :--- | :--- |
| **Role & Rules** | Static | `"You are a hospital assistant. Do not invent facts."` |
| **Output Format** | Static | `"Provide a concise answer in bullet points."` |
| **Retrieved Context** | Dynamic (`{context}`) | Top-$k$ chunks from Vector DB |
| **User Question** | Dynamic (`{question}`) | `"How can I book an appointment?"` |
| **Chat History** | Dynamic (`{chat_history}`) | Previous `HumanMessage` & `AIMessage` turns |

---

## 3. Types of Prompt Templates

### A. Python `.format()` & f-strings
- `template.format(question="What is RAG?")` — populates placeholders in an existing template string.
- `f"Question: {question}"` — evaluates inline at string-creation time.

### B. LangChain `PromptTemplate` (Single String)
```python
from langchain_core.prompts import PromptTemplate

prompt_template = PromptTemplate.from_template(
    "You are a GenAI tutor. Explain {topic} in simple English."
)
prompt = prompt_template.format(topic="Retrieval-Augmented Generation")
```

### C. LangChain `ChatPromptTemplate` (Structured Chat Messages)
Produces a list of role-tagged messages (`system`, `human`, `ai`), which is the standard for modern chat models:

```python
from langchain_core.prompts import ChatPromptTemplate

chat_template = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful hospital assistant. Answer using the provided context."),
    ("human", "Context: {context}\nQuestion: {question}")
])

messages = chat_template.format_messages(
    context="Appointments can be booked online.",
    question="How can I book an appointment?"
)
```

| `PromptTemplate` | `ChatPromptTemplate` |
| :--- | :--- |
| Produces a single formatted string | Produces a list of role-based chat messages |
| Good for simple text completion | Standard for conversational chat models |

---

## 4. Input Variables, Partial Variables & `MessagesPlaceholder`

### A. Input Variables & Validation
`PromptTemplate(input_variables=["name", "question"], template=...)` explicitly declares required variables. Missing a required variable raises a validation error immediately instead of sending a broken prompt.

### B. Partial Variables (`.partial()`)
Pre-fills fixed values once so you don't have to pass them on every call:

```python
template = PromptTemplate.from_template(
    "You are an assistant for {hospital}. Answer: {question}"
)
hospital_prompt = template.partial(hospital="Savita Hospital")
final_prompt = hospital_prompt.format(question="What services are available?")
```

### C. `MessagesPlaceholder` (Conversation History)
Inserts a dynamic list of `HumanMessage` / `AIMessage` objects into a `ChatPromptTemplate`:

```python
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful hospital assistant."),
    MessagesPlaceholder(variable_name="chat_history", optional=True),
    ("human", "Hospital context:\n{context}\n\nPatient question:\n{question}")
])
```

> **Important:** `MessagesPlaceholder` **only inserts** messages you supply—it does **not** store or persist conversation history. Your backend/checkpointer must store and pass `chat_history`.

---

## 5. Prompt Templates in RAG & LCEL (`|`)

### RAG Prompt Pattern
Combines `{context}` (from the vector retriever) and `{question}` (from the user) with grounding instructions.

### LCEL (LangChain Expression Language)
Connects runnable components using the pipe operator `|`:

```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI

prompt = ChatPromptTemplate.from_template("Explain {topic} in simple English.")
llm = ChatOpenAI(model="gpt-4.1-mini")

chain = prompt | llm
response = chain.invoke({"topic": "RAG"})
print(response.content)
```

**Flow:** `{"topic": "RAG"}` → `ChatPromptTemplate` → `ChatOpenAI` → `AIMessage`

---

## 6. Production Best Practices & Pitfalls

1. **Escaping Literal Curly Braces:** Double them (`{{` and `}}`) inside format-style templates when including literal JSON examples so they aren't parsed as variables.
2. **Template Variables vs Environment Variables:** `{question}` is a prompt placeholder; `OPENAI_API_KEY` is an environment secret—never hardcode secrets in prompts.
3. **Prompt Versioning:** Store prompts in version-controlled files (e.g., `prompts/rag_answer_v1.txt`, `v2.txt`) to test, compare, and roll back safely.
4. **Prompt Injection Defense:** Retrieved RAG docs and user messages are **untrusted inputs**. Prompt wording alone cannot guarantee security—enforce permissions, input validation, and business rules in backend code.

---

## 7. Important Interview Questions (with Answers)

1. **What is the difference between `PromptTemplate` and `ChatPromptTemplate`?**
   `PromptTemplate` outputs a single formatted string; `ChatPromptTemplate` outputs a structured list of role-tagged messages (`system`, `human`, `ai`).
2. **What are partial variables?**
   Variables pre-populated in a template via `.partial()` so they don't need to be supplied on every invocation.
3. **What is `MessagesPlaceholder`?**
   A placeholder inside `ChatPromptTemplate` that injects a list of chat message objects (such as conversation history).
4. **Does `MessagesPlaceholder` store chat history?**
   No. It only formats/inserts messages provided at runtime; storage must be handled separately.
5. **How are prompt templates used in RAG?**
   Retrieved chunks populate `{context}` and the user query populates `{question}` inside a grounded template.
6. **What is LCEL?**
   LangChain Expression Language—a declarative way to compose runnables into pipelines using `|` (e.g., `prompt | llm`).
7. **What happens if a required prompt variable is missing?**
   Formatting or invocation fails with an error, catching incomplete prompt inputs early.
8. **How do you protect a prompt template from prompt injection?**
   Treat user queries and retrieved docs as untrusted data, separate instructions from data, restrict tool permissions, validate outputs, and enforce rules in backend code.
9. **What is the difference between `.format()` and `.invoke()`?**
   `.format()` returns formatted text/messages; `.invoke()` executes any LangChain runnable (such as a template or `prompt | llm` chain) with an input dict.
10. **Why are prompt templates important in production?**
    They ensure reusability, consistency, maintainability, input validation, and clean version control.

---

## 8. Key Takeaway

**Prompt Templates** turn ad-hoc prompts into reusable, parameterized components—powering **conversational history (`MessagesPlaceholder`)**, **RAG (`{context}` + `{question}`)**, and **LCEL pipelines (`prompt | llm`)**.

---

## 9. Self-Check Quiz

1. **What is the primary purpose of a `PromptTemplate`?**
   - **Answer:** Reuse prompts with dynamic inputs at runtime
2. **What does `.partial()` do in LangChain?**
   - **Answer:** Pre-fills some template variables in advance
3. **Which component inserts conversation messages into a chat prompt?**
   - **Answer:** `MessagesPlaceholder`
4. **Does `MessagesPlaceholder` automatically save previous conversations?**
   - **Answer:** No
5. **In a RAG template, where does `{context}` come from?**
   - **Answer:** The vector retriever
6. **What does `prompt | llm` mean in LCEL?**
   - **Answer:** Connect the formatted prompt output into the LLM input
7. **What should you do with literal JSON braces inside a standard Python-format template?**
   - **Answer:** Double the braces (`{{` and `}}`)
