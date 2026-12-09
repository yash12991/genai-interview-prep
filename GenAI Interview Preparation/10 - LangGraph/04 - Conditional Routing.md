# Conditional Routing and Cycles in Practice

![Conditional Routing & Cycles in Practice](./conditional-routing-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Combining **Conditional Routing** (choosing which branch runs next) and **Cycles** (looping back to an earlier node until a condition is met) is what transforms a static pipeline into a true **agentic workflow**.

---

## 1. Conditional Routing: Classifier vs Router

Consider a hospital AI assistant handling diverse requests:
- *"What are the hospital timings?"* → General RAG workflow
- *"Book a cardiology appointment."* → Scheduling workflow
- *"I want to cancel my appointment."* → Cancellation workflow
- *"I need help."* → Clarification workflow

> [!NOTE]
> **Important Distinction:**
> - **Classifier:** Determines *what the user wants* (may use an LLM with structured output or deterministic rules).
> - **Router:** Determines *which node executes next* (usually clean Python logic inspecting state).

---

## 2. Implementing an Intent Router

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

# 1. Define State
class AssistantState(TypedDict):
    question: str
    intent: str
    response: str

# 2. Classifier Node
def classify_intent(state: AssistantState) -> dict:
    q = state["question"].lower()
    if "book" in q or "appointment" in q:
        return {"intent": "booking"}
    if "timing" in q or "hours" in q:
        return {"intent": "general"}
    if "cancel" in q:
        return {"intent": "cancellation"}
    return {"intent": "unknown"}

# 3. Routing Function
def route_intent(state: AssistantState) -> str:
    return state["intent"]

# 4. Destination Nodes
def booking_node(state: AssistantState) -> dict:
    return {"response": "Starting booking workflow."}

def general_node(state: AssistantState) -> dict:
    return {"response": "Searching hospital information."}

def cancellation_node(state: AssistantState) -> dict:
    return {"response": "Starting cancellation workflow."}

def clarify_node(state: AssistantState) -> dict:
    return {"response": "Please clarify your request."}

# 5. Build & Compile Graph
builder = StateGraph(AssistantState)
builder.add_node("classify", classify_intent)
builder.add_node("booking", booking_node)
builder.add_node("general", general_node)
builder.add_node("cancellation", cancellation_node)
builder.add_node("clarify", clarify_node)

builder.add_edge(START, "classify")
builder.add_conditional_edges(
    "classify",
    route_intent,
    {
        "booking": "booking",
        "general": "general",
        "cancellation": "cancellation",
        "unknown": "clarify",
    },
)
builder.add_edge("booking", END)
builder.add_edge("general", END)
builder.add_edge("cancellation", END)
builder.add_edge("clarify", END)

graph = builder.compile()
result = graph.invoke({
    "question": "I want to cancel my appointment",
    "intent": "",
    "response": "",
})
print(result["response"])  # Starting cancellation workflow.
```

---

## 3. What Is a Cycle in LangGraph?

In a linear workflow (`A → B → C → END`), execution only moves forward. In a **cyclic workflow**, execution can loop back to an earlier node:

```text
Generate Code → Run Tests → Tests Passed?
                    ↑          ├── Yes → END
                    └─ Fix Code ◄── No (attempts < 3)
```

Cycles allow AI agents to try a tool, inspect the result, fix errors, and repeat until a goal or stopping condition is reached.

---

## 4. Building a Cyclic Coding Agent Step by Step

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

# 1. Define State
class CodingState(TypedDict):
    code: str
    attempts: int
    test_passed: bool
    error: str
    result: str

# 2. Define Nodes
def generate_code(state: CodingState) -> dict:
    attempt = state["attempts"] + 1
    return {
        "code": f"Generated code version {attempt}",
        "attempts": attempt,
    }

def run_tests(state: CodingState) -> dict:
    # Simulate passing on the 3rd attempt
    if state["attempts"] >= 3:
        return {"test_passed": True, "error": ""}
    return {"test_passed": False, "error": "Test failed"}

def fix_code(state: CodingState) -> dict:
    return {"code": state["code"] + " (corrected)"}

def finish(state: CodingState) -> dict:
    if state["test_passed"]:
        return {"result": "Code passed all tests."}
    return {"result": "Stopped after maximum attempts."}

# 3. Conditional Router
def check_result(state: CodingState) -> str:
    if state["test_passed"]:
        return "success"
    if state["attempts"] < 3:
        return "retry"
    return "stop"

# 4. Build Graph
builder = StateGraph(CodingState)
builder.add_node("generate", generate_code)
builder.add_node("test", run_tests)
builder.add_node("fix", fix_code)
builder.add_node("finish", finish)

builder.add_edge(START, "generate")
builder.add_edge("generate", "test")
builder.add_conditional_edges(
    "test",
    check_result,
    {
        "success": "finish",
        "retry": "fix",
        "stop": "finish",
    },
)
builder.add_edge("fix", "generate")  # Creates the cycle!
builder.add_edge("finish", END)

graph = builder.compile()
result = graph.invoke({
    "code": "",
    "attempts": 0,
    "test_passed": False,
    "error": "",
    "result": "",
})
print(result)
# {'code': 'Generated code version 3', 'attempts': 3, 'test_passed': True,
#  'error': '', 'result': 'Code passed all tests.'}
```

The edge `builder.add_edge("fix", "generate")` creates the loop, while `check_result` controls whether to continue looping or exit to `finish`.

---

## 5. Business Retry Limit vs `recursion_limit`

Cycles can run infinitely if a stopping condition is never met. LangGraph provides a **recursion limit** in the invocation config:

```python
result = graph.invoke(
    initial_state,
    config={"recursion_limit": 20},
)
```

| Safeguard | What It Is | Purpose |
| --- | --- | --- |
| **Business Retry Limit** | Application logic in state (e.g., `attempts < 3`) | Graceful domain exit & fallback message |
| **`recursion_limit`** | LangGraph runtime step limit (`config={"recursion_limit": 20}`) | Hard safety net against runaway infinite loops (raises `GraphRecursionError`) |

> [!TIP]
> Always implement **both**: `recursion_limit` is a runtime safety net, not a replacement for clean business stopping conditions.

---

## 6. LLM-Based Routing in Production

In production, the classifier often uses an LLM returning structured output:

```json
{
  "intent": "reschedule",
  "confidence": 0.96
}
```

Production guardrails for LLM routing:
1. **Validate against an allowlist** of known intents; route unexpected values to a safe fallback (`clarify`).
2. **Don't treat LLM confidence as calibrated probability** — validate with deterministic rules or thresholds carefully.
3. **Never use LLM routing as authorization** — enforce user authentication and permissions in backend code before booking, cancelling, or refunding.

---

## 7. Cycles vs Retries

| Cycle | Retry |
| --- | --- |
| Graph returns to an earlier node | An operation is attempted again |
| Workflow-level control flow concept | Error / failure recovery strategy |
| Can repeat for normal reasoning (e.g., multi-step tool use) | Usually triggered after failure or poor quality |
| May span multiple nodes | May repeat a single step or subworkflow |

Not every cycle is a retry — an agent calling `tool_a` then thinking then calling `tool_b` is a cycle without any error.

---

## 8. Real-World Pattern: Corrective RAG

**Corrective RAG** is a classic combination of conditional routing and cycles:

```text
User Question → Retrieve Docs → Evaluate Relevance
                                  ├── Relevant   → Generate Answer → END
                                  └── Irrelevant → Rewrite Query ──► (Loop to Retrieve, max N tries)
```

Other common applications:
- **Coding Agent:** Generate → Test → Fix → Repeat
- **Research Agent:** Search → Inspect → Refine Query → Search again
- **Data Analysis Agent:** Analyze → Validate → Revise

---

## 9. Common Mistakes to Avoid

1. Confusing classifier (determining intent) and router (selecting next node).
2. Creating cycles without explicit stopping conditions.
3. Treating LLM classification as backend authorization.
4. Failing to handle unknown or invalid route keys.
5. Relying solely on `recursion_limit` instead of business retry limits.
6. Assuming every cycle represents an error retry.

---

## 10. Top Interview Questions & Model Answers

**Q1. What is the difference between a classifier and a router?**
> A classifier determines *what* the user wants (e.g., `"booking"` vs `"cancellation"`), often using an LLM or rules. A router inspects that state and returns *which graph node* should execute next.

**Q2. What is a cycle in LangGraph and why is it useful?**
> A cycle is an edge path that loops execution back to an earlier node. It enables iterative agent behaviors such as tool-calling loops, code self-correction, and Corrective RAG query rewriting.

**Q3. What is the difference between a business retry limit and `recursion_limit`?**
> A business retry limit (e.g., `attempts < 3`) is application logic that gracefully exits to a fallback node. `recursion_limit` is LangGraph's execution safeguard that caps total graph steps and raises an error to prevent infinite loops.

**Q4. Is every cycle a retry?**
> No. A cycle is a graph-level loop; an agent looping between LLM reasoning and multiple tool calls is a cycle even when every step succeeds.

**Q5. How does Corrective RAG use conditional routing and cycles?**
> It retrieves documents, evaluates their relevance, and uses a conditional edge: if relevant, it routes to generation; if irrelevant, it routes to a query-rewriting node that loops back to retrieval (up to a retry limit).

---

## 11. Self-Check Quiz

<details>
<summary>1. What is the responsibility of a routing function?</summary>
To inspect the current state and select the next workflow destination (node name or route key).
</details>

<details>
<summary>2. What is a cycle?</summary>
Returning execution to a previously executed node in the graph.
</details>

<details>
<summary>3. In the coding agent example, what creates the loop?</summary>
<code>builder.add_edge("fix", "generate")</code>
</details>

<details>
<summary>4. Why do we need a business retry limit?</summary>
To stop repeated attempts gracefully after a defined maximum number of tries.
</details>

<details>
<summary>5. What does <code>recursion_limit</code> protect against?</summary>
Excessive graph execution steps / runaway infinite loops.
</details>

<details>
<summary>6. Is every cycle a retry?</summary>
No — cycles can repeat for normal multi-step agent reasoning or tool use without any error.
</details>

<details>
<summary>7. What should happen when an LLM returns an unknown intent?</summary>
Validate the output against allowed intents and route to a safe fallback (such as a clarification node).
</details>

<details>
<summary>8. What is Corrective RAG?</summary>
A RAG workflow that evaluates retrieved document relevance and loops back to rewrite the query and re-retrieve if the context is insufficient.
</details>
