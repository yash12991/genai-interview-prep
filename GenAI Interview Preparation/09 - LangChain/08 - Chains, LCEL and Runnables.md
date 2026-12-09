# Chains, LCEL and Runnables

![LangChain LCEL & Runnables: Sequence, Parallel, Branch & Helpers](./chains-runnables-diagram.svg)

> **Core Idea:** **Chains** connect reusable LangChain components into complete workflows using **LCEL (`|`)**—powered by the **`Runnable`** interface (`invoke`, `stream`, `batch`, plus async `ainvoke`, `astream`, `abatch`).

---

## 1. LCEL & The `Runnable` Interface

**LCEL (LangChain Expression Language)** composes `Runnable` components declaratively with the pipe operator `|`, where the output of one step becomes the input to the next:

```python
chain = prompt | model | StrOutputParser()
```

Every `Runnable` supports:
- **`invoke()` / `ainvoke()`:** Single input → complete result
- **`stream()` / `astream()`:** Incremental output chunks
- **`batch()` / `abatch()`:** Multiple independent inputs → list of results *(concurrency depends on implementation)*

---

## 2. Core Runnable Building Blocks

| Runnable | What It Does | Mental Model |
| :--- | :--- | :--- |
| **`RunnableSequence`** | Runs steps one after another (`prompt \| model \| parser`) | **A → B → C** |
| **`RunnableParallel`** | Sends the **same input** to independent branches → returns dict | **Fan-out & collect** |
| **`RunnableBranch`** | Routes input to one branch based on `(condition, chain)` + default | **If / Else routing** |
| **`RunnableLambda`** | Wraps any custom Python function into a Runnable | **Custom Python step** |
| **`RunnablePassthrough`** | Passes input forward unchanged | **Identity / keep question** |
| **`RunnablePassthrough.assign()`** | Preserves input dict and adds new computed keys | **Enrich dict** |

---

## 3. Code Examples

### A. `RunnableParallel`
```python
from langchain_core.runnables import RunnableParallel

parallel_chain = RunnableParallel(
    intent=intent_chain,
    summary=summary_chain,
    keywords=keyword_chain
)
result = parallel_chain.invoke({"question": "I want to book a cardiologist."})
# {"intent": "...", "summary": "...", "keywords": "..."}
```

### B. `RunnableLambda`
```python
from langchain_core.runnables import RunnableLambda

clean = RunnableLambda(lambda text: text.strip().upper())
print(clean.invoke("  hello hospital  "))  # HELLO HOSPITAL
```

### C. `RunnablePassthrough` & `.assign()`
```python
from langchain_core.runnables import RunnablePassthrough

# Preserve {"question": ...} and add computed "context"
chain = RunnablePassthrough.assign(context=retriever | format_docs)
```

### D. `RunnableBranch`
```python
from langchain_core.runnables import RunnableBranch

branch = RunnableBranch(
    (lambda x: "appointment" in x["question"].lower(), appointment_chain),
    general_rag_chain
)
```
*(Note: Production routing should use validated intent classification and backend authorization—never let routing or LLM output bypass security checks.)*

---

## 4. Complete Hospital RAG Chain

```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

retriever = vector_store.as_retriever(search_kwargs={"k": 3})

prompt = ChatPromptTemplate.from_template("""
You are a hospital information assistant.
Answer using only the provided context. If unavailable, say so.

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

print(rag_chain.invoke("What are cardiology timings?"))
```

---

## 5. Important Interview Questions (with Answers)

1. **What is LCEL?**
   LangChain Expression Language—a declarative syntax using `|` to compose `Runnable` components into pipelines supporting `invoke`, `stream`, `batch`, and async execution.
2. **What is a `Runnable`?**
   LangChain's unified execution interface shared by prompts, models, retrievers, parsers, and custom functions.
3. **What is the difference between `RunnableSequence` and `RunnableParallel`?**
   `RunnableSequence` executes components sequentially (`A | B | C`); `RunnableParallel` runs independent branches concurrently on the same input and returns a dict.
4. **What is `RunnableLambda`?**
   Wraps a custom Python function so it can participate in an LCEL chain.
5. **What is the difference between `RunnablePassthrough()` and `RunnablePassthrough.assign()`?**
   `RunnablePassthrough()` forwards input unchanged; `.assign()` keeps an input dictionary intact while adding new computed key-value pairs.
6. **What is `RunnableBranch`?**
   Conditional routing that evaluates `(condition, chain)` pairs in order and falls back to a default chain.

---

## 6. Key Takeaway

- **`RunnableSequence` (`|`)** = One after another.
- **`RunnableParallel`** = Independent branches on the same input.
- **`RunnableBranch`** = Conditional path selection.
- **`RunnablePassthrough` + `RunnableLambda`** = Glue custom Python and original inputs seamlessly into RAG chains.

---

## 7. Self-Check Quiz

1. **What does LCEL stand for?**
   - **Answer:** LangChain Expression Language
2. **What does the pipe operator (`|`) do in LCEL?**
   - **Answer:** Connects components sequentially (`RunnableSequence`)
3. **Which Runnable executes independent branches using the same input?**
   - **Answer:** `RunnableParallel`
4. **What does `RunnableLambda` do?**
   - **Answer:** Wraps a Python function as a `Runnable`
5. **What does `RunnablePassthrough` do?**
   - **Answer:** Passes input unchanged
6. **What does `RunnablePassthrough.assign()` do?**
   - **Answer:** Adds computed fields while preserving the input dictionary
7. **Which Runnable supports conditional routing?**
   - **Answer:** `RunnableBranch`
8. **Which method is used to execute a chain with incremental output?**
   - **Answer:** `stream()`
