# StateGraph in Depth

![StateGraph in Depth: Schemas, Partial Updates & Reducers](./stategraph-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** `StateGraph` is LangGraph's main graph-building class. You give it a **State Schema**, register **Nodes** and **Edges**, and call `.compile()` to produce an executable stateful workflow.

---

## 1. What Is `StateGraph`?

`StateGraph` defines a workflow that operates on a shared state schema.

```python
from langgraph.graph import StateGraph

builder = StateGraph(HospitalState)
```

Main responsibilities of `StateGraph`:
- Define the graph's shared **state structure**.
- Register **nodes** (`add_node`).
- Connect nodes using **edges** (`add_edge`, `add_conditional_edges`).
- Configure execution and **compile** (`builder.compile()`) into a runnable graph.

> [!NOTE]
> `StateGraph` is a **builder**, not the final executable graph. You must call `.compile()` before invoking or streaming it.

---

## 2. Understanding the State Schema

A **State Schema** defines the fields maintained throughout the workflow. The most common approach is Python's `TypedDict`.

```python
from typing import TypedDict

class HospitalState(TypedDict):
    question: str
    department: str
    date: str
    response: str
```

| Field | Type | Purpose |
| --- | --- | --- |
| `question` | `str` | User's question |
| `department` | `str` | Selected hospital department |
| `date` | `str` | Preferred appointment date |
| `response` | `str` | Generated final response |

Actual runtime input is a plain Python dictionary matching the schema:

```python
initial_state = {
    "question": "Book a cardiology appointment",
    "department": "",
    "date": "2026-12-11",
    "response": "",
}
```

- **`TypedDict`** = Defines the expected structure (static type hints).
- **Dictionary** = Holds the actual runtime values.

> [!WARNING]
> **Interview Point:** `TypedDict` provides static type hints for dictionary structures — it does **not** automatically validate field types at runtime (use Pydantic `BaseModel` if you need runtime validation).

---

## 3. How Nodes Interact with State (Partial Updates)

A node receives the current `state` and returns a dictionary containing **only the fields it wants to update**:

```python
def identify_department(state: HospitalState) -> dict:
    question = state["question"]
    if "cardiology" in question.lower():
        return {"department": "Cardiology"}
    return {"department": "General"}
```

- **Initial State:** `{"question": "Book a cardiology appointment", "department": "", "date": "2026-12-11", "response": ""}`
- **Node Return:** `{"department": "Cardiology"}`
- **Updated State:** `{"question": "Book a cardiology appointment", "department": "Cardiology", "date": "2026-12-11", "response": ""}`

By default, for ordinary fields without a reducer, **a new value replaces the previous value** for that key, while all other keys remain intact.

---

## 4. What Is a Reducer?

A **reducer** defines *how* an incoming node update is combined with the existing value of a state field.

- **Without a reducer:** New value **replaces** the old value.
- **With a reducer:** LangGraph runs `reducer(old_value, new_value)` to compute the next value.

### Why Reducers Matter (Example: Action History)

Suppose an agent performs multiple steps and you want to keep a log of all actions:

```python
# Without a reducer -> overwrites previous list
class AgentState(TypedDict):
    actions: list[str]
# {"actions": ["Started"]} + {"actions": ["Searched policy"]}
# => {"actions": ["Searched policy"]}  (Lost "Started"!)
```

```python
# With operator.add reducer -> concatenates lists
from typing import TypedDict, Annotated
import operator

class AgentState(TypedDict):
    actions: Annotated[list[str], operator.add]
# {"actions": ["Started"]} + {"actions": ["Searched policy"]}
# => {"actions": ["Started", "Searched policy"]}
```

Reducers are essential for **conversation messages**, **execution logs**, and **accumulated tool results**.

---

## 5. Why Do We Use `Annotated` & Custom Reducers?

In `actions: Annotated[list[str], operator.add]`:
- `list[str]` tells Python the field holds a list of strings.
- `Annotated[...]` attaches metadata to the type hint.
- `operator.add` is the reducer metadata LangGraph reads to merge updates.

You can also supply **custom reducer functions** `fn(old, new) -> merged`:

```python
def merge_unique(old: list[str], new: list[str]) -> list[str]:
    return list(dict.fromkeys(old + new))

class AgentState(TypedDict):
    actions: Annotated[list[str], merge_unique]
```

This combines lists while preserving order and deduplicating repeated items.

---

## 6. Multiple Nodes Updating State (Sequential vs Parallel)

When multiple nodes update the same state field:
- **Sequential execution:** Node B runs after Node A and sees Node A's updated state.
- **Parallel execution (fan-out):** LangGraph collects updates from parallel branches and merges them using the field's reducer.
- **Parallel conflict:** If two parallel nodes update the **same** field that has **no reducer** (default overwrite), LangGraph raises an `InvalidUpdateError` conflict.

Always attach an appropriate reducer (such as `operator.add` or `add_messages`) to fields written by parallel branches.

---

## 7. Special Case: `MessagesState` and `add_messages`

Conversation history is the most common state field in LLM apps. LangGraph provides `MessagesState` and the `add_messages` reducer out of the box:

```python
from langgraph.graph import MessagesState

class ChatState(MessagesState):
    user_id: str
```

Or define it explicitly:

```python
from typing import Annotated, TypedDict
from langchain_core.messages import AnyMessage, HumanMessage
from langgraph.graph.message import add_messages

class ChatState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]

def chatbot(state: ChatState) -> dict:
    return {"messages": [HumanMessage(content="Hello!")]}
```

### `operator.add` vs `add_messages`

| Reducer | Behavior |
| --- | --- |
| `operator.add` | Blindly concatenates two lists |
| `add_messages` | **Message-aware merging:** appends new messages, assigns/tracks message IDs, and **updates an existing message** if an incoming message shares the same `id` |

---

## 8. Input, Internal, and Output Schemas

Often you don't want external callers to supply internal scratchpad fields (like retrieved `context`), nor do you want to expose every internal field in the final output.

```python
from typing_extensions import TypedDict
from langgraph.graph import StateGraph

class InputState(TypedDict):
    question: str

class OverallState(TypedDict):
    question: str
    context: str
    answer: str

class OutputState(TypedDict):
    answer: str

builder = StateGraph(
    OverallState,
    input_schema=InputState,
    output_schema=OutputState,
)
```

- `input_schema`: Fields accepted from callers.
- `OverallState`: Full internal state shared across nodes.
- `output_schema`: Fields returned to the caller after `END`.

---

## 9. Optional Fields (`NotRequired`)

Fields populated mid-workflow may not exist in the initial input. Use `NotRequired`:

```python
from typing import NotRequired
from typing_extensions import TypedDict

class HospitalState(TypedDict):
    question: str
    department: NotRequired[str]
    available_slots: NotRequired[list[str]]
```

> [!NOTE]
> `NotRequired` means the key **may be absent** from the dictionary — it does **not** automatically initialize the field to `""` or `[]`. Always check with `state.get("department")` before reading an optional key.

---

## 10. Complete Runnable Example — State & Reducers

```python
from typing import TypedDict, Annotated
import operator
from langgraph.graph import StateGraph, START, END

# 1. Define State
class AgentState(TypedDict):
    question: str
    actions: Annotated[list[str], operator.add]
    response: str

# 2. Define Nodes
def search_policy(state: AgentState) -> dict:
    return {"actions": ["Searched hospital policy"]}

def check_availability(state: AgentState) -> dict:
    return {"actions": ["Checked doctor availability"]}

def generate_response(state: AgentState) -> dict:
    return {"response": "Cardiology slots are available."}

# 3. Build & Compile Graph
builder = StateGraph(AgentState)
builder.add_node("search_policy", search_policy)
builder.add_node("check_availability", check_availability)
builder.add_node("generate_response", generate_response)

builder.add_edge(START, "search_policy")
builder.add_edge("search_policy", "check_availability")
builder.add_edge("check_availability", "generate_response")
builder.add_edge("generate_response", END)

graph = builder.compile()

result = graph.invoke({
    "question": "Find a cardiology appointment",
    "actions": [],
    "response": "",
})
print(result)
# {
#   "question": "Find a cardiology appointment",
#   "actions": ["Searched hospital policy", "Checked doctor availability"],
#   "response": "Cardiology slots are available."
# }
```

---

## 11. Quick Reference Table

| Concept | Meaning |
| --- | --- |
| `State` | Shared data maintained across the graph |
| `State Schema` | `TypedDict` / Pydantic model defining state structure |
| `Node` | Function taking `state` and returning partial updates |
| `Reducer` | Function `(old, new) -> merged` combining updates |
| `Annotated` | Attaches reducer metadata to a type hint |
| `operator.add` | Concatenates lists |
| `add_messages` | ID-aware message merging reducer |
| `MessagesState` | Built-in base state with `messages` + `add_messages` |
| `input_schema` / `output_schema` | Controls external input & output interfaces |

---

## 12. Common Mistakes to Avoid

1. Returning the entire state from every node instead of partial updates.
2. Assuming default state fields append values (they **overwrite**).
3. Using `operator.add` when replacement is intended (or vice versa).
4. Assuming `TypedDict` validates types at runtime.
5. Confusing `add_messages` with `operator.add`.
6. Writing to a field from parallel nodes without a reducer.
7. Assuming `NotRequired` auto-initializes an empty value.

---

## 13. Top Interview Questions & Model Answers

**Q1. What is `StateGraph`?**
> `StateGraph` is LangGraph's main graph-builder class. It defines a stateful workflow over a shared state schema, where nodes read state and return updates, and edges control execution flow until compiled.

**Q2. Does every node need to return the complete state?**
> No. A node returns a dictionary containing only the fields it wants to update; LangGraph merges those updates into the shared state.

**Q3. What is a reducer, and what happens without one?**
> A reducer defines how a new update is combined with the existing value of a field. Without a reducer, LangGraph replaces the existing value with the new update.

**Q4. Why do we use `Annotated` in LangGraph state schemas?**
> `Annotated` attaches metadata—specifically a reducer function like `operator.add` or `add_messages`—to a field's type hint so LangGraph knows how to merge updates.

**Q5. What is the difference between `operator.add` and `add_messages`?**
> `operator.add` simply concatenates lists, whereas `add_messages` is message-aware: it appends new messages, tracks message IDs, and updates an existing message in place when IDs match.

**Q6. What are `input_schema` and `output_schema`?**
> They let you separate the caller-facing input and output structures from `OverallState`, keeping internal working fields (like retrieved RAG chunks or scratchpads) hidden from external callers.

---

## 14. Self-Check Quiz

<details>
<summary>1. What does StateGraph define?</summary>
A workflow operating on a shared state schema (nodes, edges, and state transitions).
</details>

<details>
<summary>2. Does every node need to return the complete state?</summary>
No — it only needs to return a dictionary of the fields it updates.
</details>

<details>
<summary>3. What happens by default when a node updates a normal state field?</summary>
The old value is replaced (overwritten) by the new value.
</details>

<details>
<summary>4. What does `operator.add` do for list state fields?</summary>
It concatenates the existing list and the newly returned list.
</details>

<details>
<summary>5. What is the purpose of `Annotated` in a state schema?</summary>
To attach metadata—such as a reducer function—to a field's type annotation.
</details>

<details>
<summary>6. What is the difference between `add_messages` and `operator.add`?</summary>
`add_messages` handles message IDs and updates existing messages with matching IDs, whereas `operator.add` just concatenates lists.
</details>

<details>
<summary>7. What does `NotRequired` mean in `TypedDict`?</summary>
The key may be absent from the dictionary (it does not auto-initialize a default value).
</details>

<details>
<summary>8. What do separate `input_schema` and `output_schema` help achieve?</summary>
They control the graph's external input and output interface independently from its internal state.
</details>
