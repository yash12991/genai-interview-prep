# Nodes and Edges in Depth

![Nodes, Edges & Routing Primitives in LangGraph](./nodes-edges-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **Nodes** are the units of work (Python functions, LLM calls, DB queries, tool runs) that read and update state. **Edges** (`add_edge`, `add_conditional_edges`, `Command`, `Send`) control how execution moves between nodes.

---

## 1. What Is a Node?

A **node** is an individual unit of work inside a LangGraph workflow. In a hospital AI assistant, each node handles a focused task:

| Node | Responsibility |
| --- | --- |
| `classify_query` | Identify user intent |
| `retrieve_policy` | Search hospital policy documents |
| `check_availability` | Query available appointment slots |
| `generate_response` | Produce the final user-facing answer |
| `book_appointment` | Submit a confirmed booking |

A node can run any operation: plain Python logic, LLM calls, database queries, REST APIs, tool executions, or data transformations.

> [!NOTE]
> A node is **not** necessarily an AI agent — it can simply be an ordinary Python function.

```python
def my_node(state: AssistantState) -> dict:
    return {"response": "Hello!"}

builder.add_node("my_node", my_node)
```

---

## 2. How Node Execution Works

Given `Node A → Node B → Node C`:
1. Node A receives the current `state`.
2. Node A performs its operation and returns a partial state update.
3. LangGraph applies that update to the shared state.
4. Node B receives the updated state and continues execution.

```python
def node_a(state: AssistantState) -> dict:
    return {"department": "Cardiology"}

def node_b(state: AssistantState) -> dict:
    return {"response": f"Department: {state['department']}"}
```

Node B immediately sees `"Cardiology"` produced by Node A.

---

## 3. Normal Edges (`add_edge`)

A **normal edge** defines a fixed, unconditional transition between two nodes.

```python
from langgraph.graph import START, END

builder.add_edge(START, "node_a")
builder.add_edge("node_a", "node_b")
builder.add_edge("node_b", END)
```

- `START`: Virtual entry point of the graph.
- `END`: Virtual termination point of the graph.

Normal edges do **not** inspect state or make decisions — they always follow the configured destination.

---

## 4. Conditional Edges (`add_conditional_edges`)

When the next step depends on runtime state (e.g., user intent = `"booking"` vs `"general"` vs `"unknown"`), use a **conditional edge**.

**Conditional Edge = A connection that invokes a routing function on the current state to choose the next node.**

### Step-by-Step Implementation

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

# 1. Define State
class AssistantState(TypedDict):
    question: str
    intent: str
    response: str

# 2. Create Nodes
def classify_intent(state: AssistantState) -> dict:
    q = state["question"].lower()
    if "appointment" in q or "book" in q:
        return {"intent": "booking"}
    if "timing" in q or "policy" in q:
        return {"intent": "general"}
    return {"intent": "unknown"}

def booking_node(state: AssistantState) -> dict:
    return {"response": "Starting appointment workflow."}

def rag_node(state: AssistantState) -> dict:
    return {"response": "Searching hospital knowledge."}

def clarify_node(state: AssistantState) -> dict:
    return {"response": "Could you clarify your request?"}

# 3. Create Routing Function (returns a route key, does NOT execute the node)
def route_request(state: AssistantState) -> str:
    if state["intent"] == "booking":
        return "booking"
    if state["intent"] == "general":
        return "rag"
    return "clarify"

# 4. Register Nodes & Edges
builder = StateGraph(AssistantState)
builder.add_node("classify", classify_intent)
builder.add_node("booking", booking_node)
builder.add_node("rag", rag_node)
builder.add_node("clarify", clarify_node)

builder.add_edge(START, "classify")
builder.add_conditional_edges(
    "classify",     # Source node
    route_request,  # Routing function
    {               # Route key -> Destination node
        "booking": "booking",
        "rag": "rag",
        "clarify": "clarify",
    },
)
builder.add_edge("booking", END)
builder.add_edge("rag", END)
builder.add_edge("clarify", END)

# 5. Compile & Invoke
graph = builder.compile()
result = graph.invoke({
    "question": "I want to book an appointment",
    "intent": "",
    "response": "",
})
print(result)
# {'question': 'I want to book an appointment', 'intent': 'booking', 'response': 'Starting appointment workflow.'}
```

> [!TIP]
> A conditional routing function can also return `END` directly when a workflow should stop early.

---

## 5. Normal Edges vs Conditional Edges

| Feature | Normal Edge | Conditional Edge |
| --- | --- | --- |
| **Behavior** | Predefined, unconditional | Decision-based |
| **API** | `builder.add_edge("a", "b")` | `builder.add_conditional_edges("a", route_fn, mapping)` |
| **Inspects State?** | No | Yes (via routing function) |
| **Best For** | Fixed sequential steps | Branching, retries, and agent loops |

---

## 6. Multiple Outgoing Normal Edges (Parallel Branches)

```python
builder.add_edge(START, "fetch_policies")
builder.add_edge(START, "fetch_doctors")
```

> [!WARNING]
> **Interview Gotcha:** Multiple outgoing normal edges from the same node are **NOT** an `if/else` choice. LangGraph schedules **both** destination nodes in parallel during the same superstep!

Use this when independent tasks can run concurrently (e.g., fetching hospital policies and doctor profiles simultaneously). If parallel branches write to the same state key, make sure that key has an appropriate **reducer** (like `operator.add`).

---

## 7. `Command`: State Update + Routing in One Return

Instead of writing a node that updates `intent` and a separate routing function that reads `intent`, `Command` lets a node **update state and choose the next node (`goto`) together**:

```python
from langgraph.types import Command

def classify_and_route(state: AssistantState) -> Command:
    if "appointment" in state["question"].lower():
        return Command(
            update={"intent": "booking"},
            goto="booking",
        )
    return Command(
        update={"intent": "general"},
        goto="rag",
    )
```

- `update`: Dictionary of state updates to apply.
- `goto`: Next node (or list of nodes) to execute.

> [!NOTE]
> When a node uses `Command(goto=...)`, you do not need a separate `add_conditional_edges` for that same routing decision.

---

## 8. `Send`: Dynamic Fan-Out (Map-Reduce)

Suppose a user asks: *"Compare the cardiology, neurology, and dermatology departments."* You don't know at graph-build time how many departments there will be.

`Send` dynamically dispatches multiple parallel work items to a target node with custom payloads:

```python
from langgraph.types import Send

def dispatch_departments(state: dict) -> list[Send]:
    return [
        Send("process_department", {"department": name})
        for name in state["departments"]
    ]
```

This creates a dynamic map-reduce fan-out:
- `process_department({"department": "Cardiology"})`
- `process_department({"department": "Neurology"})`
- `process_department({"department": "Dermatology"})`

Common use cases: parallel document summarization, multi-topic research, batch file processing, and multi-source retrieval.

---

## 9. Quick Decision Guide: Which Mechanism Should You Use?

| Requirement | Mechanism |
| --- | --- |
| Fixed next step | **Normal edge** (`add_edge`) |
| Choose one route from state | **Conditional edge** (`add_conditional_edges`) |
| Update state and route inside one node | **`Command(update=..., goto=...)`** |
| Dynamically fan out N parallel tasks | **`Send(node, payload)`** |
| Run fixed independent branches concurrently | **Multiple outgoing normal edges** |

---

## 10. Production & Security Considerations

1. **Validate routing outputs:** Always map or validate router return values against allowed destination nodes and handle unknown/fallback intents.
2. **Never treat LLM routing as authorization:** If an LLM classifies a request as `"book_appointment"` or `"refund"`, enforce user authentication, RBAC, and business rules in your backend before executing sensitive mutations.
3. **Guard cycles with retry limits:** Combine conditional loops with attempt counters and `recursion_limit` to prevent infinite loops.
4. **Protect parallel writes:** Ensure any state field updated by parallel branches uses a compatible reducer.

---

## 11. Top Interview Questions & Model Answers

**Q1. What is a Node in LangGraph?**
> A node is a Python function or runnable representing one step in a workflow. It receives the current state, performs work (Python logic, LLM call, DB query, tool run), and returns a partial state update.

**Q2. What is the difference between Normal Edges and Conditional Edges?**
> Normal edges (`add_edge`) always transition to a fixed next node unconditionally. Conditional edges (`add_conditional_edges`) call a routing function on the current state to dynamically select the next node.

**Q3. What happens when a node has multiple outgoing normal edges?**
> LangGraph does not pick one as an `if/else`; it schedules all target nodes to run in parallel in the same superstep.

**Q4. What does `Command` do in LangGraph?**
> `Command` lets a node return both a state update (`update={...}`) and the next destination (`goto="..."`) in a single return value, removing the need for a separate routing function.

**Q5. When would you use `Send`?**
> Use `Send` for dynamic fan-out / map-reduce workflows where the number of parallel sub-tasks (e.g., processing N uploaded files or comparing N departments) is only known at runtime.

**Q6. Why shouldn't an LLM's routing decision authorize a payment or booking?**
> LLM outputs are probabilistic and vulnerable to prompt injection. LangGraph controls workflow routing, while backend code must enforce authentication, permissions, and deterministic business validation.

---

## 12. Self-Check Quiz

<details>
<summary>1. What does a node do?</summary>
It receives the current state, performs an operation (Python logic, LLM call, tool, DB query), and returns a partial state update.
</details>

<details>
<summary>2. Which method creates a normal edge?</summary>
<code>builder.add_edge()</code>
</details>

<details>
<summary>3. What does a conditional edge use?</summary>
A routing decision (a router function that inspects the current state and returns the next route key).
</details>

<details>
<summary>4. What happens with multiple outgoing normal edges?</summary>
They schedule parallel branches in the same superstep (not an if/else choice).
</details>

<details>
<summary>5. What does Command combine?</summary>
A state update (<code>update</code>) and routing (<code>goto</code>) in a single node return.
</details>

<details>
<summary>6. What is Send useful for?</summary>
Dynamically dispatching N parallel work items with custom payloads (map-reduce workflows).
</details>

<details>
<summary>7. A patient asks to book an appointment. Which mechanism chooses the booking workflow based on intent?</summary>
A conditional edge (or <code>Command</code>).
</details>

<details>
<summary>8. Should an LLM's decision alone authorize a payment?</summary>
No — backend authorization, authentication, and deterministic validation are required.
</details>
