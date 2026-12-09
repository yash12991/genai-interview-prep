# Agent Architecture

![AI Agent Architecture: Controller, ReAct, Tools & Guardrails](./agent-architecture-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** An AI agent is built from five cooperating layers: **Agent Controller (Orchestrator)**, **Reasoning Engine (LLM)**, **Tool Layer**, **Memory / State**, and **Guardrails**. The LLM *requests* actions; the controller validates and *executes* them.

---

## 1. High-Level Agent Architecture

```text
User Input (Goal)
  │
  ▼
Agent Controller / Orchestrator
  ├──► Memory / State (Working + Conversation + Long-Term)
  ├──► LLM Reasoning Engine (Decides next step / tool call)
  └──► Tool Layer (Validates & executes external APIs)
         │
         ▼
    Observation ──► Back to LLM until Final Response
```

---

## 2. The Five Core Layers

### A. Agent Controller / Orchestrator
The controller manages the execution lifecycle:
- Sends prompts and available tool schemas to the LLM.
- Receives structured tool-call requests from the model.
- Validates tool names, arguments, and permissions.
- Executes approved tools and feeds observations back to the LLM.
- Enforces loop limits and stopping conditions.

### B. Reasoning Engine (LLM)
The LLM interprets user intent, detects missing info (e.g., asking which department or date), chooses tools, interprets observations, and drafts the final response.

> [!WARNING]
> LLM reasoning is probabilistic and never guaranteed to be correct. Backend code must validate all critical decisions.

### C. Tool Layer (Function Calling vs Tool Execution)

| Tool | Responsibility |
| --- | --- |
| `search_doctors` | Find doctors by specialty |
| `check_availability` | Retrieve open appointment slots |
| `book_appointment` | Create an appointment record |
| `cancel_appointment` | Cancel an existing booking |
| `send_notification` | Send confirmation message |

**Important Interview Distinction:**
- **Function Calling:** The LLM emits a structured JSON request (e.g., `{"tool": "check_availability", "arguments": {...}}`).
- **Tool Execution:** Your backend validates the request and actually runs the function. A tool-call request does **not** mean the action has happened yet.

### D. Memory & State

| Memory Type | Purpose |
| --- | --- |
| **Working Memory** | Current task variables (e.g., `doctor`, `available_slots`, `selected_slot`) |
| **Conversation Memory** | Previous chat messages in the session |
| **Long-Term Memory** | User preferences or facts retained across separate sessions |

LangGraph's `StateGraph` and checkpointers manage working state and persistent thread progress cleanly.

---

## 3. ReAct Architecture (Reasoning + Acting)

**ReAct** stands for **Reasoning + Acting**—a pattern where the model alternates between thinking about a task, calling a tool, and observing the result:

**`Thought → Action → Observation → Repeat → Final Answer`**

Example for *"Find the next available cardiologist appointment"*:
1. **Thought:** Need to find cardiology doctors first.
2. **Action:** `search_doctors("Cardiology")`
3. **Observation:** Found Dr. Sharma and Dr. Patil.
4. **Thought:** Need to check Dr. Sharma's open slots.
5. **Action:** `check_availability("Dr. Sharma")`
6. **Observation:** `10:00 AM` and `11:30 AM` available.
7. **Final Response:** *"The earliest available slot is 10:00 AM. Would you like to book it?"*

| Normal Prompting | ReAct |
| --- | --- |
| Single direct generation | Alternates reasoning and tool actions |
| No live external data | Uses real-time tool observations |
| One-shot response | Multi-step adaptive execution |

> [!NOTE]
> In production, avoid exposing raw internal chain-of-thought to end users—show concise action summaries instead (e.g., *"Checking Dr. Sharma's availability..."*).

---

## 4. Planning Architecture

Two primary planning strategies:

| Strategy | How It Works | Best When |
| --- | --- | --- |
| **Plan-First, Execute-Later** | Agent drafts the full step-by-step plan before running tools | Complex dependencies or human plan approval needed |
| **Incremental Planning** | Agent picks one action, observes the result, then decides the next | Outcomes are unknown upfront and change the next step |

---

## 5. Guardrails and Security Controls

Never let an LLM alone authorize sensitive actions (bookings, cancellations, refunds, data exports). Enforce:
1. **Authentication:** Who is the user?
2. **Authorization:** Do they own the resource / have permission?
3. **Input Validation:** Are arguments well-formed and within bounds?
4. **Business-Rule Validation:** Does the action satisfy policy (e.g., refund eligibility)?
5. **Human Approval (HITL):** Require confirmation for high-impact mutations.
6. **Execution Logging:** Record an audit trail of every tool call and outcome.

---

## 6. Top Interview Questions & Model Answers

**Q1. Explain the architecture of an AI agent.**
> An AI agent combines an **LLM reasoning engine**, an **orchestrator/controller**, a **tool layer**, **memory/state**, and **guardrails**. The controller runs the execution loop: sending context and tool schemas to the LLM, validating and executing requested tools, returning observations, and stopping when the goal is complete.

**Q2. What is ReAct?**
> **ReAct (Reasoning + Acting)** is an agent pattern where the model alternates between reasoning (`Thought`), invoking a tool (`Action`), and inspecting the output (`Observation`) across multiple steps until it reaches a final answer.

**Q3. What is the difference between Function Calling and Tool Execution?**
> Function calling is the LLM generating a structured request to invoke a function with arguments; tool execution is the backend validating that request and actually running the code.

**Q4. What is the difference between ReAct and Planning?**
> ReAct interleaves step-by-step reasoning with immediate tool actions, whereas planning focuses on mapping out the sequence of steps needed to achieve a goal (either upfront or incrementally). Both are often combined.

**Q5. Why are guardrails critical in agent architectures?**
> Because LLM decisions are probabilistic and susceptible to prompt injection or hallucinated arguments. Backend guardrails enforce authentication, authorization, input schemas, and business rules before any sensitive action runs.

---

## 7. Self-Check Quiz

<details>
<summary>1. What is the main responsibility of an agent controller?</summary>
Managing model calls, tool validation/execution, state updates, and loop stopping conditions.
</details>

<details>
<summary>2. What does ReAct stand for?</summary>
Reasoning and Acting.
</details>

<details>
<summary>3. Who executes a requested tool?</summary>
The application backend (after validating the tool call and user permissions).
</details>

<details>
<summary>4. What is planning?</summary>
Determining the sequence of steps required to achieve a goal.
</details>

<details>
<summary>5. What happens after a tool result is received?</summary>
The agent observes the result, updates state, and decides whether to call another tool or return a final response.
</details>

<details>
<summary>6. What should authorize a sensitive refund operation?</summary>
Backend authentication, authorization, and deterministic business-rule checks (plus human approval when needed), never an LLM response alone.
</details>
