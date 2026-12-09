# Planning and Reasoning in AI Agents

![Planning & Reasoning in AI Agents](./planning-reasoning-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **Reasoning** analyzes information to decide *what to do next*; **Planning** organizes a sequence of actions to reach a goal via **Task Decomposition**. Modern agents combine patterns like **ReAct**, **Plan-and-Execute**, **Reflection**, **Self-Consistency**, and **Tree of Thoughts**.

---

## 1. Reasoning vs Planning

| Dimension | Reasoning | Planning |
| --- | --- | --- |
| **Focus** | Analyzes context, missing info, and tool results | Determines an ordered sequence of steps toward a goal |
| **Cadence** | Happens repeatedly at each step | Often created upfront before execution (and updated if needed) |
| **Example** | *"Tests failed with SyntaxError → I should fix line 12"* | *"1. Search doctors → 2. Check slots → 3. Confirm → 4. Book"* |

> [!WARNING]
> LLM reasoning is never guaranteed to be correct. Always validate critical decisions with deterministic application logic and trusted data.

---

## 2. Task Decomposition

**Task Decomposition** breaks a high-level goal into smaller, manageable subtasks:

```text
Main Goal: Plan Mumbai Trip
  ├── Find transportation
  ├── Search hotels & compare prices
  ├── Find places to visit
  └── Assemble itinerary & present final plan
```

Why it matters:
- Complex goals become easier to execute and debug.
- Specialized tools can handle specific subtasks.
- Independent subtasks can run in parallel.
- Progress is explicit and trackable.

---

## 3. Five Major Planning & Reasoning Techniques

### A. ReAct (Reasoning + Acting)
Alternates between **Reason → Act (Tool) → Observe** step by step.
- **Pros:** Flexible, adapts to real-time tool outputs.
- **Cons:** Multiple LLM calls, can loop or take unnecessary actions without step limits.

### B. Plan-and-Execute
A **Planner** drafts the full step list upfront; an **Executor** runs each step; an **Evaluator/Replanner** adjusts if something unexpected happens.
- **Pros:** Clear structure, easy to inspect or approve the plan before execution.
- **Cons:** Initial plan can become stale; planning adds upfront latency.

### C. Reflection
Evaluates a previous output or tool result (e.g., running unit tests on generated code) and uses that feedback to revise and retry.
- **Pros:** Catches mistakes iteratively; great for coding and research agents.
- **Cons:** Extra LLM calls/cost; evaluator itself can be wrong; needs reliable criteria.

### D. Self-Consistency
Generates multiple independent reasoning paths for the same problem and picks the most consistent answer (e.g., majority agreement across 3 paths solving `15% of 200 = 30`).
- **Pros:** Improves reliability on tricky reasoning tasks.
- **Cons:** Higher compute/token cost; agreement still does not guarantee truth.

### E. Tree of Thoughts (ToT)
Explores multiple branching reasoning paths, scores each branch, and expands only promising candidates rather than committing to one path early.
- **Pros:** Strong for complex search/planning problems.
- **Cons:** Computationally expensive; requires a good scoring/evaluation function.

### Quick Comparison

| Technique | Core Mechanism | Best Use Case |
| --- | --- | --- |
| **ReAct** | Reason + Act + Observe loop | Dynamic tool-using assistants |
| **Plan-and-Execute** | Draft plan upfront, then execute | Multi-step structured workflows |
| **Reflection** | Critique & revise own outputs | Coding, writing, QA agents |
| **Self-Consistency** | Sample multiple paths & vote | Math/logic reasoning tasks |
| **Tree of Thoughts** | Branch, score, and prune paths | Complex search & puzzle/plan design |

> [!TIP]
> These techniques are **not** mutually exclusive: a coding agent can use **Plan-and-Execute** for the roadmap, **ReAct** to run tools, and **Reflection** to fix failing tests.

---

## 4. Implementing Planning Patterns in LangGraph

| LangGraph Feature | Role in Planning & Reasoning |
| --- | --- |
| **`StateGraph`** | Holds plan steps, current step index, tool outputs, and attempts |
| **Nodes** | `planner`, `executor`, `evaluator`, `replanner` |
| **Conditional Edges** | Routes between `continue`, `replan`, or `END` |
| **Cycles** | Powers ReAct loops, reflection retries, and replanning |
| **Checkpointing & Interrupts** | Saves progress and pauses for human plan approval |

---

## 5. Production Safeguards

1. Set a **maximum iteration limit** and explicit stopping conditions.
2. Enforce **tool allowlists** and strict argument validation.
3. Add **timeouts, retry limits, and cost/latency tracking**.
4. Require **human approval (HITL)** for sensitive mutations.
5. Use **deterministic backend code** for business rules and authorization.
6. **Log** all plans, tool calls, and observations for debugging.

---

## 6. Top Interview Questions & Model Answers

**Q1. What is task decomposition?**
> Breaking a complex, high-level goal into smaller, manageable subtasks that can be executed, tracked, and verified individually (or in parallel).

**Q2. What is the difference between ReAct and Plan-and-Execute?**
> ReAct decides one action at a time in a `Reason → Act → Observe` loop. Plan-and-Execute drafts a multi-step plan upfront using a Planner and executes it with an Executor, replanning only if needed.

**Q3. What is Reflection in AI agents?**
> Reflection is evaluating an agent's previous output or tool result (such as test failures or critique) and feeding that feedback into a revision step to improve the result.

**Q4. How do Self-Consistency and Tree of Thoughts differ?**
> Self-Consistency samples multiple independent reasoning chains and picks the majority/consistent final answer. Tree of Thoughts explicitly branches at intermediate steps, evaluates partial states, and prunes/expands promising branches.

**Q5. Why are iteration limits critical in planning agents?**
> Without max iteration limits and clear stopping conditions, an agent in a ReAct or Reflection loop can run indefinitely, causing runaway API costs, latency spikes, and uncontrolled tool calls.

---

## 7. Self-Check Quiz

<details>
<summary>1. What is task decomposition?</summary>
Breaking a complex task into smaller, manageable subtasks.
</details>

<details>
<summary>2. Which approach alternates reasoning, action, and observation?</summary>
ReAct.
</details>

<details>
<summary>3. Which approach creates a plan before execution?</summary>
Plan-and-Execute.
</details>

<details>
<summary>4. What is reflection?</summary>
Evaluating previous outputs or actions and using feedback to improve them.
</details>

<details>
<summary>5. Which technique explores multiple branching reasoning paths?</summary>
Tree of Thoughts (ToT).
</details>

<details>
<summary>6. What does self-consistency do?</summary>
Generates multiple candidate reasoning paths and selects a consistent answer.
</details>

<details>
<summary>7. Why should agent loops have maximum iteration limits?</summary>
To prevent endless execution loops, excessive API costs, and uncontrolled tool calls.
</details>
