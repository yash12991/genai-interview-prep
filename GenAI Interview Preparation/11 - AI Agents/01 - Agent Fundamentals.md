# Agent Fundamentals

![AI Agent Fundamentals: Core Loop & Architecture](./agent-fundamentals-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** A standard **LLM** generates text; an **AI Agent** uses an LLM as its reasoning engine to **decide actions, call external tools, observe results, and loop** until a goal is achieved.

---

## 1. What Is an AI Agent?

An **AI Agent** is a system that uses an AI model to understand a goal, decide what steps are needed, and execute actions using available tools or resources.

For example, when a patient says *"Book a cardiology appointment tomorrow"*:
- A **normal chatbot** might explain *how* to book an appointment.
- An **AI agent** can identify the department, search doctors, check open slots, ask the patient to confirm, and call the authorized booking tool.

> [!NOTE]
> The LLM does **not** directly touch your database. Your backend exposes **authorized tools**, validates arguments, executes the tool, and returns observations to the model.

---

## 2. LLM vs Chatbot vs AI Agent

| Concept | Role |
| --- | --- |
| **LLM** | Core model that generates text / structured outputs (`Prompt → Text`) |
| **Chatbot** | Conversational interface managing chat turns (may or may not use tools) |
| **AI Agent** | Decision-making system that picks tools, observes results, and loops toward a goal |

A chatbot can also be agentic—these categories are not mutually exclusive.

---

## 3. Four Core Components of an AI Agent

| Component | Responsibility |
| --- | --- |
| **Brain (LLM)** | Interprets user intent, selects next actions, and reasons over tool results |
| **Tools** | External functions/APIs (`search_doctors()`, `check_availability()`, `book_appointment()`) |
| **Memory / State** | Tracks intermediate task data (e.g., `department`, `doctor`, `selected_slot`) |
| **Planning / Decision-Making** | Determines the next step toward the goal or when to stop / ask for human approval |

---

## 4. The Agent Loop

The heart of any agent is the **Agent Loop**:

**`Think → Act → Observe → Think → Act → Finish`**

1. **Goal:** User provides a task (*"Book a cardiology appointment"*).
2. **Think:** LLM decides what action/tool is needed next.
3. **Act:** Backend validates and executes the selected tool (e.g., `check_availability()`).
4. **Observe:** Tool returns results to the agent and updates state.
5. **Loop or Finish:** Repeat if more steps are needed, pause for human confirmation, or return the final answer.

---

## 5. AI Workflow vs AI Agent (Key Interview Distinction)

| Dimension | AI Workflow | AI Agent |
| --- | --- | --- |
| **Control Flow** | Predefined steps written by developer | Dynamic next-action selection by LLM |
| **Predictability** | High; fixed or deterministic branches | Lower; paths adapt to observations |
| **Debugging & Testing** | Simpler | Harder; requires tracing, limits & evals |
| **Best For** | Standard RAG, extraction, fixed pipelines | Open-ended tasks, multi-tool reasoning |

> [!TIP]
> Agents still operate inside **developer-defined boundaries** (allowed tools, schemas, authorization, and step limits)—they are not unrestricted.

---

## 6. How Real Tool Execution Works (Python Flow)

In a real LLM-powered agent:
1. LLM receives the user prompt + tool schemas (names, descriptions, JSON parameters).
2. LLM emits a structured **tool call** request (e.g., `calculate(a=10, b=20)`).
3. **Backend validates** the tool name, arguments, and user permissions.
4. **Backend executes** the Python function / API.
5. Tool output is appended as a tool message and sent back to the LLM.
6. LLM either calls another tool or produces the final answer.

---

## 7. Classical Types of AI Agents

From classical AI theory (modern LLM agents often combine several):

| Agent Type | Behavior |
| --- | --- |
| **Simple Reflex** | Acts strictly on current input using predefined rules |
| **Model-Based** | Maintains an internal representation/state of the environment |
| **Goal-Based** | Selects actions to achieve a specific target state |
| **Utility-Based** | Evaluates competing outcomes using a utility/preference score |
| **Learning Agent** | Improves behavior over time from experience or feedback |

> [!WARNING]
> Do **not** assume every LLM agent automatically learns from conversations—unless you explicitly implement feedback loops, memory stores, or fine-tuning.

---

## 8. AI Agent vs LangGraph

| LangGraph | AI Agent |
| --- | --- |
| Graph-based **orchestration framework** | **System** that reasons and takes actions |
| Provides State, Nodes, Edges, Cycles & Checkpointing | Uses an LLM, tools, and observations |
| Controls execution & safety limits | Chooses actions within allowed boundaries |

LangGraph is commonly used to **implement** an AI agent using an `Agent Node (LLM)`, a `Tool Node`, `Conditional Edges` (loop vs `END`), and a `Checkpointer`.

---

## 9. Top Interview Questions & Model Answers

**Q1. What is an AI agent?**
> An AI agent is a system that uses an AI model to understand a goal, dynamically choose actions, and execute them via external tools while observing results until the task is complete.

**Q2. What is the Agent Loop?**
> The iterative **Think → Act → Observe** cycle: the LLM reasons about the goal, invokes a tool, inspects the tool's output, and repeats until it can return a final response.

**Q3. What is the difference between an LLM and an AI agent?**
> An LLM generates text/structured outputs from a prompt. An AI agent wraps an LLM with tools, state, and a control loop so it can interact with external systems and complete multi-step tasks.

**Q4. What is the difference between an AI workflow and an AI agent?**
> An AI workflow follows developer-defined, predictable steps, whereas an AI agent lets the LLM dynamically decide which tool or step to run next based on observations.

**Q5. Can an AI agent work without an LLM?**
> Yes. Classical AI agents use rule engines, search, or planning algorithms. LLMs power modern language agents, but are not mandatory for all agents.

**Q6. Does an AI agent have unrestricted access to tools?**
> No. The application backend must define allowed tools, validate arguments, enforce user authorization, and require human confirmation for sensitive actions.

---

## 10. Self-Check Quiz

<details>
<summary>1. What is the primary purpose of an AI agent?</summary>
To work toward a goal by deciding and taking actions using available tools.
</details>

<details>
<summary>2. What is the agent loop?</summary>
<code>Think → Act → Observe</code> (repeated until finished).
</details>

<details>
<summary>3. Who actually executes an agent's tool request?</summary>
The application's backend / tool code (after validating the tool call and permissions).
</details>

<details>
<summary>4. What is a predefined sequence of steps generally called?</summary>
An AI workflow.
</details>

<details>
<summary>5. Can an AI agent work without an LLM?</summary>
Yes (classical rule-based or planning agents).
</details>

<details>
<summary>6. What is LangGraph?</summary>
A graph-based orchestration framework used to build stateful workflows and AI agents.
</details>

<details>
<summary>7. Does every LLM agent learn from its conversations?</summary>
No — learning requires explicit feedback, memory, or retraining mechanisms.
</details>
