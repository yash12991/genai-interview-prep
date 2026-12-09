# LangGraph Fundamentals

![LangGraph Fundamentals: State, Nodes, Edges & Cycles](./langgraph-fundamentals-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **LangGraph** is a stateful orchestration framework for building multi-step AI workflows and agents using **graph-based execution** (State, Nodes, Edges, Conditional Routing, and Cycles) — solving what linear LangChain pipelines alone cannot cleanly manage.

---

## 1. Why Do We Need LangGraph?

Imagine building a **hospital AI appointment assistant**. A patient says:

> *"I want to book an appointment with a cardiologist tomorrow."*

The backend must execute a multi-step workflow:
1. Understand the user's request (`department`, `date`).
2. Check doctor availability in the database.
3. Find open appointment slots.
4. Ask the patient to confirm.
5. Book the appointment and send a confirmation.

Now imagine the patient replies:

> *"Actually, show me a different time."*

The system must **loop back**, check availability again, update the state, and wait for a new confirmation.

### Why a Simple Linear Chain Breaks Down

A basic LCEL chain (`prompt | model | parser`) is designed for **linear, single-pass pipelines**. Real-world AI assistants require:

| Requirement | Why Linear Chains Struggle | How LangGraph Solves It |
| --- | --- | --- |
| **Conditional Decisions** | Hard to express multi-branch routing cleanly | **Conditional Edges** inspect state and route dynamically |
| **Repeated Execution (Loops)** | Standard chains are DAGs (acyclic) | **Cycles** allow nodes to loop back until a goal is met |
| **Shared Memory Across Steps** | Passing variables manually gets messy | **Shared State** (`TypedDict` / Pydantic) flows through every node |
| **Human-in-the-Loop (HITL)** | No built-in pause/resume mechanism | **Checkpointing** pauses execution for human approval and resumes later |
| **Error Recovery & Retries** | Failure restarts the whole pipeline | State snapshots enable **resuming** from the last checkpoint |

---

## 2. What Is LangGraph?

**LangGraph** is an orchestration framework (built by the LangChain ecosystem) for building **stateful, multi-actor AI applications and agents** modeled as graphs.

In LangGraph, a workflow is defined using five core ideas:
1. **State:** Shared structured data maintained across the entire workflow.
2. **Nodes:** Individual functions or operations (LLM calls, tool calls, DB queries, validation).
3. **Edges:** Fixed transitions connecting one node to the next.
4. **Conditional Edges:** Dynamic routing functions that inspect the state and choose the next node.
5. **Cycles:** Loops where execution returns to an earlier node (e.g., agent tool-calling loops or user slot re-selection).

> [!NOTE]
> **Important Distinction:** LangGraph **does not replace** LangChain, your LLM, or your vector database. You still use LangChain models, prompts, retrievers, and tools *inside* LangGraph nodes — LangGraph orchestrates how those steps execute together.

---

## 3. LangChain vs LangGraph (Interview Comparison)

| Dimension | LangChain (LCEL Chains) | LangGraph |
| --- | --- | --- |
| **Execution Model** | Linear pipeline / Directed Acyclic Graph (DAG) | Stateful Graph with **Cycles** |
| **State Management** | Inputs/outputs passed step-to-step | Centralized **Shared State** updated by nodes |
| **Loops & Retries** | Not natively suited for arbitrary loops | First-class support for **cycles** and agent loops |
| **Branching** | Basic (`RunnableBranch`) | Clean **Conditional Edges** over graph state |
| **Persistence & Resume** | Application must manage manually | Built-in **Checkpointers** (`thread_id`) |
| **Human-in-the-Loop** | Difficult to pause mid-chain | Built-in **interrupt / resume** support |
| **Best Use Cases** | Simple RAG, summarization, extraction | AI Agents, multi-step assistants, multi-agent systems |

---

## 4. The Four Core Concepts of LangGraph

### A. State
The **State** is a shared data structure (typically a Python `TypedDict` or Pydantic model) that represents the current snapshot of the workflow. Every node receives the current state and returns a **partial dictionary update** to merge into the state.

```python
from typing import TypedDict, Optional

class AppointmentState(TypedDict):
    user_message: str
    department: Optional[str]
    selected_slot: Optional[str]
    is_available: bool
    confirmed: bool
    response: str
```

### B. Nodes
A **Node** is a Python function (or `Runnable`) that:
1. Takes the current `state` as input.
2. Performs work (calls an LLM, queries a database, runs a tool, validates data).
3. Returns a dictionary containing only the state fields it wants to update.

```python
def understand_request(state: AppointmentState) -> dict:
    # In production, an LLM extracts department & preferred time
    return {"department": "Cardiology"}
```

### C. Edges (Normal Edges)
An **Edge** defines an unconditional transition from Node A to Node B:
- `START` → `understand_request`
- `understand_request` → `check_availability`
- `confirm_and_book` → `END`

`START` and `END` are special built-in virtual nodes marking graph entry and termination.

### D. Conditional Edges
A **Conditional Edge** uses a **router function** that reads the current `state` and returns the name of the next node to execute.

```python
def route_availability(state: AppointmentState) -> str:
    if state["is_available"]:
        return "confirm_and_book"
    return "suggest_alternative"  # can loop back (cycle)
```

---

## 5. How LangGraph Executes a Workflow (Step-by-Step)

1. **Receive Input:** Application invokes the compiled graph with an initial state (e.g., `{"user_message": "Book cardiology tomorrow"}`).
2. **Enter at `START`:** LangGraph routes to the first node.
3. **Execute Node:** The node runs and returns a partial state update.
4. **Update State:** LangGraph merges the update into the central state (using reducers if configured, e.g., appending messages).
5. **Follow Edge / Conditional Edge:** LangGraph determines the next node (or loops back if a cycle condition is met).
6. **Terminate at `END`:** When a node transitions to `END`, the final state is returned to the caller.

---

## 6. Why Cycles Matter in AI Applications

Traditional data pipelines are **DAGs** (Directed Acyclic Graphs) — data flows forward and never loops back. Modern AI agents, however, **need cycles**:

- **Tool-Calling Loop:** `Agent LLM` → decides to call `search_doctors` tool → `Tool Node` executes → returns to `Agent LLM` to inspect results and decide if another tool call is needed.
- **Self-Correction / Retry:** `Generate SQL` → `Validate SQL` → if syntax error, loop back to `Generate SQL` with error feedback.
- **User Clarification Loop:** `Propose Slot` → user says *"Show another time"* → loop back to `Check Availability`.

> [!TIP]
> Always include a termination condition (or `recursion_limit`) when designing cycles so a graph cannot loop infinitely.

---

## 7. Complete Python Example: First LangGraph Workflow

Below is a minimal runnable `StateGraph` demonstrating state, nodes, normal edges, conditional routing, and compiling/invoking the graph.

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

# 1. Define Shared State
class AppointmentState(TypedDict):
    user_message: str
    department: str
    slot_available: bool
    attempts: int
    final_response: str

# 2. Define Nodes
def understand_request(state: AppointmentState) -> dict:
    msg = state["user_message"].lower()
    dept = "Cardiology" if "heart" in msg or "cardio" in msg else "General Medicine"
    return {"department": dept, "attempts": state.get("attempts", 0)}

def check_availability(state: AppointmentState) -> dict:
    attempts = state["attempts"] + 1
    # Simulate: first attempt finds no slot; second attempt finds an alternative slot
    available = attempts >= 2
    return {"slot_available": available, "attempts": attempts}

def suggest_alternative(state: AppointmentState) -> dict:
    # Prepares state for another availability check (cycle)
    return {"final_response": "Checking next available slot..."}

def confirm_and_book(state: AppointmentState) -> dict:
    return {
        "final_response": (
            f"Appointment confirmed in {state['department']} "
            f"(found on attempt {state['attempts']})."
        )
    }

# 3. Conditional Router Function
def route_after_check(state: AppointmentState) -> str:
    if state["slot_available"]:
        return "confirm_and_book"
    if state["attempts"] >= 3:
        return "confirm_and_book"  # safety exit
    return "suggest_alternative"

# 4. Build the Graph
builder = StateGraph(AppointmentState)

builder.add_node("understand_request", understand_request)
builder.add_node("check_availability", check_availability)
builder.add_node("suggest_alternative", suggest_alternative)
builder.add_node("confirm_and_book", confirm_and_book)

builder.add_edge(START, "understand_request")
builder.add_edge("understand_request", "check_availability")
builder.add_conditional_edges(
    "check_availability",
    route_after_check,
    {
        "confirm_and_book": "confirm_and_book",
        "suggest_alternative": "suggest_alternative",
    },
)
builder.add_edge("suggest_alternative", "check_availability")  # Cycle!
builder.add_edge("confirm_and_book", END)

# 5. Compile & Invoke
graph = builder.compile()
result = graph.invoke({"user_message": "I need a cardiologist tomorrow", "attempts": 0})
print(result["final_response"])
# Output: Appointment confirmed in Cardiology (found on attempt 2).
```

---

## 8. Key Production Capabilities in LangGraph

### Checkpointing vs State vs Persistence (Important Distinction)

| Concept | What It Is | Role in Production |
| --- | --- | --- |
| **State** | The in-flight data schema (`TypedDict`) passed between nodes | Holds current conversation, extracted entities, tool outputs |
| **Checkpointing** | Saving a snapshot of `State` after every node execution (super-step) | Enables pause/resume, time-travel debugging, and crash recovery |
| **Persistence** | Storing checkpoints durably (e.g., SQLite, Postgres) keyed by `thread_id` | Allows multi-turn conversations across separate HTTP requests |

### Human-in-the-Loop (HITL)
In sensitive domains like healthcare or finance, you don't want an AI to book or charge without confirmation. LangGraph lets you **interrupt** execution right before `confirm_and_book`, return the proposed slot to the user, wait minutes or hours, and **resume** from the exact checkpoint using the same `thread_id`.

---

## 9. LangGraph vs AI Agents

A common interview question: *"Is LangGraph an AI agent?"*

**No.** LangGraph is the **orchestration framework** used to build AI agents and complex workflows:
- An **Agent** is a system where an LLM dynamically decides which tools or actions to take.
- **LangGraph** provides the **graph runtime** (state, cycles, conditional edges, persistence) that controls how that agent loops, calls tools, handles errors, and pauses for human input.

---

## 10. Real-World Production Architecture (Hospital Assistant)

```text
User ("Book cardiologist tomorrow")
  │
  ▼
FastAPI Backend (attaches thread_id="patient-42")
  │
  ▼
LangGraph Compiled Graph (with Postgres Checkpointer)
  ├──► Node 1: Intent & Entity Extraction (LLM + Structured Output)
  ├──► Node 2: RAG Policy Check / Doctor Lookup (Retriever)
  ├──► Conditional Edge: Slot Available?
  │       ├── No  ──► Node 3: Propose Alternative ──► (Cycle back)
  │       └── Yes ──► [INTERRUPT: Wait for Patient Confirmation]
  └──► Node 4: Book Appointment Tool ──► END
```

---

## 11. Top GenAI Interview Questions & Model Answers

**Q1. What is LangGraph and why was it created?**
> LangGraph is a graph-based orchestration framework for building stateful, multi-step AI applications and agents. It was created because traditional linear chains (DAGs) struggle with cycles, shared mutable state, complex conditional branching, and long-running human-in-the-loop workflows.

**Q2. What is the difference between LangChain and LangGraph?**
> LangChain provides building blocks (models, prompts, retrievers, parsers) and LCEL for linear pipelines. LangGraph sits on top as a stateful graph orchestrator supporting cycles, centralized state, checkpointing, and pause/resume workflows.

**Q3. What are the core building blocks of a LangGraph application?**
> **State** (shared data schema), **Nodes** (Python functions/runnables that update state), **Edges** (fixed transitions), **Conditional Edges** (router functions choosing the next node based on state), plus `START` and `END` markers.

**Q4. Why are cycles important in LangGraph?**
> Cycles enable an LLM to call a tool, inspect the result, and loop back to call another tool or retry a failed step (e.g., SQL self-correction or asking a user for a different appointment time) until a stopping condition is met.

**Q5. How does LangGraph handle memory across multiple turns or server restarts?**
> Through **Checkpointers** (e.g., `MemorySaver`, `PostgresSaver`) paired with a `thread_id`. After each node executes, LangGraph saves a state snapshot, allowing the next request with the same `thread_id` to resume seamlessly.

**Q6. What is Human-in-the-Loop (HITL) in LangGraph?**
> HITL allows the graph to pause before a critical node (like booking an appointment or executing a payment), wait for external human approval or input, and then resume execution from the saved checkpoint.

**Q7. How does a Node update State in LangGraph?**
> A node receives the current state dictionary and returns a partial dictionary containing only the keys it modified. LangGraph merges those updates into the shared state (or applies reducer functions like appending to a message list).

**Q8. What happens if a cycle in LangGraph never reaches `END`?**
> LangGraph enforces a `recursion_limit` (default 25 steps) to prevent infinite loops and raises a `GraphRecursionError`. Production graphs should also include explicit attempt counters in state.

---

## 12. Key Takeaway

> [!TIP]
> **One-Line Summary:** Use **LangChain** to build individual LLM components and linear chains; use **LangGraph** whenever your application needs **stateful memory, branching logic, agent loops (cycles), persistence, or human-in-the-loop control**.

---

## 13. Self-Check Quiz

<details>
<summary>1. Why is a standard LCEL chain insufficient for an interactive appointment-booking assistant?</summary>
Because LCEL chains are primarily linear/acyclic pipelines, whereas appointment booking requires loops (re-checking slots), branching, shared state, and pausing for user confirmation.
</details>

<details>
<summary>2. What does a LangGraph Node receive and return?</summary>
It receives the current shared `State` and returns a partial dictionary of updates to merge into the `State`.
</details>

<details>
<summary>3. What is the difference between a normal Edge and a Conditional Edge?</summary>
A normal edge always transitions to one fixed next node; a conditional edge runs a routing function on the current state to dynamically choose the next node.
</details>

<details>
<summary>4. What do `START` and `END` represent in `StateGraph`?</summary>
`START` is the virtual entry point of the graph, and `END` marks termination of the workflow.
</details>

<details>
<summary>5. How does LangGraph enable Human-in-the-Loop workflows?</summary>
By saving state checkpoints (`Checkpointer`) and interrupting execution before a sensitive node so it can resume later with the same `thread_id`.
</details>

<details>
<summary>6. Does LangGraph replace LangChain?</summary>
No. LangChain components (chat models, prompt templates, tools, retrievers) are typically used inside LangGraph nodes.
</details>
