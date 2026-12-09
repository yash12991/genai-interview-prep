# Persistence and Checkpointing in LangGraph

![Persistence & Checkpointing in LangGraph](./persistence-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **Persistence** saves workflow state across turns and crashes. **Checkpointing** captures snapshots of graph state at each step under a `thread_id`, enabling multi-turn memory, crash recovery, state inspection, and **Human-in-the-Loop (HITL)** pause/resume.

---

## 1. What Is Persistence and Checkpointing?

- **State:** Current in-flight workflow data.
- **Checkpoint:** A saved snapshot of graph state and execution progress (like saving a game).
- **Persistence:** The ability to durably save and restore checkpoints across requests or restarts.
- **Resume:** Continuing execution from the exact saved checkpoint.

Why it matters:
1. Resume multi-turn conversations from where they stopped.
2. Recover progress after interruptions or process restarts.
3. Pause for human approval (`interrupt()`) and resume minutes or hours later.
4. Inspect or rewind previous workflow states (`get_state_history`).

---

## 2. How LangGraph Implements Checkpointing

You attach a **checkpointer** when compiling the graph:

```python
from langgraph.checkpoint.memory import InMemorySaver

checkpointer = InMemorySaver()
graph = builder.compile(checkpointer=checkpointer)
```

| Checkpointer | Storage | Use Case |
| --- | --- | --- |
| `InMemorySaver` | Application RAM | Development, unit tests, prototyping (**lost on restart**) |
| `PostgresSaver` / `SqliteSaver` | Durable database | Production multi-turn workflows & crash recovery |

---

## 3. What Is `thread_id`?

A `thread_id` uniquely identifies a conversation or workflow execution so LangGraph knows which checkpoint history to load and update.

```python
config = {
    "configurable": {
        "thread_id": "conversation-001"
    }
}

result = graph.invoke(
    {"question": "What are cardiology timings?"},
    config=config,
)
```

- **Same `thread_id`:** Resumes and appends to the same workflow thread.
- **Different `thread_id`:** Starts an isolated workflow thread.

> [!WARNING]
> **Security Note:** A `thread_id` is an identifier, **not** an authentication or authorization mechanism. Your backend must still verify that the authenticated user owns that `thread_id`.

---

## 4. Inspecting and Updating Saved State

LangGraph provides built-in methods to inspect and modify checkpointed state:

```python
# 1. Get current state snapshot
snapshot = graph.get_state(config)
print(snapshot.values)

# 2. Get full checkpoint history (time-travel / debugging)
for snap in graph.get_state_history(config):
    print(snap.values)

# 3. Update saved state manually
graph.update_state(
    config,
    {"question": "What are dermatology timings?"},
)
```

---

## 5. Human-in-the-Loop (HITL) with `interrupt()`

When a workflow must pause for human approval before a critical action (e.g., booking an appointment or sending an email), use `interrupt()`:

```python
from langgraph.types import interrupt, Command

def approval_node(state):
    decision = interrupt({"message": "Approve this appointment?"})
    return {"approved": decision}
```

Execution flow:
1. Graph reaches `interrupt(...)`, **pauses**, and saves a checkpoint under `thread_id`.
2. Application returns the prompt to the user/admin.
3. Later, resume the **exact same `thread_id`** with `Command(resume=...)`:

```python
result = graph.invoke(
    Command(resume=True),
    config=config,
)
```

> [!TIP]
> In a real booking system, always **revalidate slot availability and user authorization** on resume before committing the booking—a slot could have been taken while waiting for human approval.

---

## 6. Persistence vs Conversation History vs Long-Term Memory

| Concept | Scope & Purpose |
| --- | --- |
| **Conversation History** | Previous chat messages within a session (`messages`) |
| **Checkpointing** | Graph state + execution step snapshots for a `thread_id` |
| **Long-Term Memory** | User preferences/facts persisted **across unrelated threads** (requires a separate store/DB) |

---

## 7. Production Gotcha: External Side Effects & Idempotency

Checkpointing does **not** guarantee exactly-once execution of external APIs:
1. Graph calls a payment API → payment succeeds.
2. Server crashes *before* saving the next checkpoint.
3. On resume, LangGraph re-runs that node → **duplicate payment!**

Protect external side effects using:
- **Idempotency keys** passed to payment/booking APIs
- **Database transactions** and unique operation IDs
- **Explicit status tracking** before executing mutations

---

## 8. Top Interview Questions & Model Answers

**Q1. What is checkpointing in LangGraph?**
> Checkpointing saves snapshots of graph state and execution progress after each step, enabling crash recovery, state inspection, and pause/resume workflows.

**Q2. What is a `thread_id`?**
> A `thread_id` is the identifier passed in `config["configurable"]["thread_id"]` that associates a workflow run with its saved checkpoint history.

**Q3. When should you use `InMemorySaver` vs a database checkpointer?**
> `InMemorySaver` stores checkpoints in RAM and is great for development/testing, but data is lost on restart. Production systems should use a durable checkpointer like `PostgresSaver`.

**Q4. How does Human-in-the-Loop work in LangGraph?**
> A node calls `interrupt(...)` to pause execution and save a checkpoint; once human input arrives, the app resumes the same `thread_id` using `Command(resume=...)`.

**Q5. Is checkpointing the same as long-term memory?**
> No. Checkpointing is scoped to a single `thread_id`. Long-term memory across unrelated threads requires a separate memory store or database.

**Q6. Does checkpointing prevent duplicate external API calls?**
> No. If a crash happens after an external API call succeeds but before the checkpoint commits, resuming can replay the node. Use idempotency keys and transactions to make side effects safe.

---

## 9. Self-Check Quiz

<details>
<summary>1. What does a checkpoint store?</summary>
A snapshot of graph state and execution progress.
</details>

<details>
<summary>2. What identifies a particular LangGraph conversation thread?</summary>
<code>thread_id</code>
</details>

<details>
<summary>3. Which checkpointer is useful for development but not durable across restarts?</summary>
<code>InMemorySaver</code>
</details>

<details>
<summary>4. What does <code>interrupt()</code> do?</summary>
Pauses graph execution and saves a checkpoint so a human can review/approve.
</details>

<details>
<summary>5. How do you resume an interrupted workflow?</summary>
Invoke the graph with <code>Command(resume=...)</code> and the same <code>thread_id</code> configuration.
</details>

<details>
<summary>6. Is checkpointing the same as long-term memory?</summary>
No — checkpointing is per-thread workflow state; long-term memory spans across threads.
</details>

<details>
<summary>7. Does checkpointing guarantee a payment API is called exactly once?</summary>
No — you still need idempotency keys and database transactions.
</details>

<details>
<summary>8. What is the purpose of <code>get_state_history()</code>?</summary>
To inspect previous checkpoint snapshots for debugging or time-travel.
</details>
