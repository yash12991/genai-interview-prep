# Multi-Agent Systems

![Multi-Agent Systems: Patterns & Orchestration](./multi-agent-systems-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** A **Multi-Agent System (MAS)** coordinates multiple specialized agents—each with its own prompt, tools, state, and permissions—to solve complex tasks. Start simple: **more agents do not automatically improve performance** and add cost, latency, and debugging overhead.

---

## 1. What Is a Multi-Agent System?

A **Multi-Agent System** consists of multiple independent decision-making agents collaborating toward a shared goal (or related sub-goals).

Example hospital assistant split across specialized agents:
- **Supervisor Agent:** Coordinates workflow and delegates tasks.
- **Research Agent:** Finds doctors and hospital policies.
- **Scheduling Agent:** Checks slots and prepares bookings.
- **Payment Agent:** Handles payment workflows.
- **Notification Agent:** Sends confirmations.

---

## 2. Single-Agent vs Multi-Agent Systems

| Dimension | Single Agent | Multi-Agent System |
| --- | --- | --- |
| **Decision-Making** | One agent handles everything | Multiple specialized agents collaborate |
| **Complexity** | Simpler to build & debug | Higher orchestration & communication overhead |
| **Permissions** | Single toolset | Least-privilege tools/permissions per agent |
| **Cost & Latency** | Lower | Higher (extra LLM calls & handoffs) |

> [!WARNING]
> **Engineering Principle:** A single agent with well-designed tools is often sufficient. Only introduce multiple agents when specialization, parallel execution, or permission isolation gives a measurable benefit.

---

## 3. Five Multi-Agent Architecture Patterns

| Pattern | How It Works | Pros | Limitations |
| --- | --- | --- | --- |
| **Supervisor** | Central supervisor delegates to workers and collects results | Clear coordination & control | Supervisor can become a bottleneck / single point of failure |
| **Network / Decentralized** | Peer agents message and hand off directly to each other | Flexible; no central bottleneck | Hard to debug; risk of circular delegation loops |
| **Hierarchical** | Multi-level managers (Top Lead → Team Managers → Workers) | Scales to large multi-team workflows | Highest orchestration complexity & latency |
| **Sequential (Pipeline)** | Output of Agent 1 feeds Agent 2 → Agent 3 → Agent 4 | Simple, predictable dependencies | Slower end-to-end; no parallelism |
| **Parallel + Aggregator** | Independent agents run concurrently, then results merge | Faster throughput; great for comparisons | Needs conflict resolution & aggregation |

---

## 4. Agent Communication Mechanisms

1. **Direct Message Passing:** Structured JSON/message handoffs (`from`, `to`, `task`, `data`).
2. **Shared State:** Agents read and write to a common workflow state (e.g., LangGraph `StateGraph`).
3. **Shared Infrastructure:** External queues/databases (`PostgreSQL`, `Redis`, `RabbitMQ`, `Kafka`) for distributed, asynchronous multi-agent systems.

---

## 5. Multi-Tool Single Agent vs Multi-Agent System

> [!NOTE]
> **Classic Interview Question:** *"If one agent has 5 tools (`search_doctors`, `check_availability`, `book_appointment`, `pay`, `notify`), is it a multi-agent system?"*
> **No.** That is still a **single-agent system** because **one** reasoning loop makes all decisions. A **multi-agent system** has **multiple** independent decision-making agents.

---

## 6. Implementing Multi-Agent Systems in LangGraph

LangGraph models each agent as a **node** or **subgraph**, coordinated via **shared state**, **conditional routing**, and **cycles**:

```text
START → Supervisor ──(Conditional Routing)──┬──► Research Agent ───┐
            ▲                               ├──► Analysis Agent ───┼──► Back to Supervisor → END
            │                               └──► Scheduling Agent ─┘
            └──────────────────────────────────────────────────────┘
```

LangGraph provides the orchestration runtime—you still define clear stopping conditions, recursion limits, and backend authorization.

---

## 7. When to Use vs Avoid Multi-Agent Systems

- **Use MAS when:** Responsibilities are cleanly separable, different agents need isolated permissions/tools, independent subtasks can run in parallel, or independent verification/critique adds quality.
- **Avoid MAS when:** A single agent with tools solves the task reliably, tasks are simple, or communication overhead outweighs the gains.

---

## 8. Top Interview Questions & Model Answers

**Q1. What is a Multi-Agent System?**
> An architecture in which multiple specialized decision-making agents collaborate—each with its own instructions, tools, and responsibilities—to achieve a shared goal.

**Q2. What is Supervisor Architecture?**
> A central supervisor agent decomposes the goal, delegates subtasks to specialized worker agents, receives their results, and decides the next step until completion.

**Q3. How does Decentralized (Network) Architecture differ from Supervisor?**
> In a decentralized network, agents communicate and hand off tasks directly to peers without routing every decision through a central supervisor—reducing bottlenecks but increasing coordination and loop risks.

**Q4. Is an agent with 5 tools a Multi-Agent System?**
> No. Having multiple tools under one decision-making LLM is a multi-tool single agent. A multi-agent system requires multiple distinct decision-making agents.

**Q5. What are the main challenges of Multi-Agent Systems?**
> Higher token cost and latency, communication overhead, conflicting agent outputs, circular delegation loops, security boundaries, and harder debugging.

---

## 9. Self-Check Quiz

<details>
<summary>1. What is a Multi-Agent System?</summary>
Multiple specialized agents collaborating or coordinating to achieve a shared goal or related tasks.
</details>

<details>
<summary>2. Which architecture uses a central coordinating agent?</summary>
Supervisor architecture.
</details>

<details>
<summary>3. Which architecture allows agents to communicate directly?</summary>
Network / Decentralized architecture.
</details>

<details>
<summary>4. What happens in sequential architecture?</summary>
Agents execute one after another, passing each agent's output as input to the next.
</details>

<details>
<summary>5. What is the main benefit of parallel agents?</summary>
Independent tasks execute simultaneously for higher throughput and faster comparisons.
</details>

<details>
<summary>6. Does one agent with five tools count as five agents?</summary>
No — that is a multi-tool single agent.
</details>

<details>
<summary>7. Does adding more agents always improve performance?</summary>
No — it can increase cost, latency, and debugging complexity without improving quality.
</details>
