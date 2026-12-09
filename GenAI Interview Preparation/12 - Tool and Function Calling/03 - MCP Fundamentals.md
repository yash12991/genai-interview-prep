# MCP Fundamentals (Model Context Protocol)

![Model Context Protocol (MCP): Architecture & Capabilities](./mcp-fundamentals-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **MCP (Model Context Protocol)** is an open communication protocol (over **JSON-RPC 2.0**) that standardizes how AI applications (**Hosts / Clients**) discover and use **Tools, Resources, and Prompts** exposed by external **MCP Servers** (GitHub, databases, filesystems, APIs).

---

## 1. What Is MCP and Why Was It Needed?

Without a standard protocol, building $M$ AI apps that each connect to $N$ external services (GitHub, Drive, Slack, Postgres) requires $M \times N$ custom integrations.

MCP turns this into a standardized connector layer:
- **MCP Server** implements the service integration once and exposes capabilities via MCP.
- Any **MCP-compatible AI Application** connects via an **MCP Client** to discover and invoke those capabilities.

> [!NOTE]
> MCP is **not** an LLM, an agent framework, or a database — it is a **communication protocol**.

---

## 2. Three Main Architectural Components

| Component | Role | Examples / Responsibilities |
| --- | --- | --- |
| **MCP Host** | The user-facing AI application | Claude Desktop, IDE coding assistant, custom chatbot; manages LLM, creates clients, enforces permissions |
| **MCP Client** | Protocol connector inside the Host | Establishes session, negotiates capabilities, sends JSON-RPC requests (`tools/list`, `tools/call`) |
| **MCP Server** | Exposes external capabilities | GitHub, Filesystem, Postgres, Google Drive servers; exposes Tools, Resources, Prompts |

---

## 3. Three Core MCP Capabilities

| Capability | Memory Trick | Purpose | Example |
| --- | --- | --- | --- |
| **Tools** | *"Do something"* | Model-controlled executable functions | `search_repositories()`, `create_github_issue()` |
| **Resources** | *"Read something"* | URI-addressed data/context | `file:///project/README.md`, DB rows, logs |
| **Prompts** | *"Guide something"* | Reusable parameterized prompt templates | `review_pull_request` |

Example MCP tool definition:

```json
{
  "name": "search_repositories",
  "description": "Search GitHub repositories",
  "inputSchema": {
    "type": "object",
    "properties": {
      "query": { "type": "string" }
    },
    "required": ["query"]
  }
}
```

---

## 4. Communication Format, Methods & Lifecycle

MCP uses **JSON-RPC 2.0** messages:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {}
}
```

| Method | Purpose |
| --- | --- |
| `initialize` | Handshake: exchange protocol version & supported capabilities |
| `tools/list` / `tools/call` | Discover tools / execute a tool |
| `resources/list` / `resources/read` | Discover resources / read a resource URI |
| `prompts/list` / `prompts/get` | Discover prompt templates / retrieve a prompt |

**Connection Lifecycle:**
1. **Initialization** (`initialize` handshake) → 2. **Capability Negotiation** → 3. **`initialized` notification** → 4. **Normal Operations** (`tools/call`, `resources/read`, etc.) → 5. **Shutdown**.

---

## 5. MCP Transport Mechanisms

| Transport | How It Works | Best For |
| --- | --- | --- |
| **STDIO** | Host spawns local MCP server subprocess and communicates over `stdin` / `stdout` (logs go to `stderr`) | Local filesystems, desktop apps, local dev tools |
| **Streamable HTTP** | Communicates over HTTP (with optional SSE streaming) | Remote, cloud-hosted, and shared enterprise MCP servers |

*(Older MCP specs used HTTP+SSE; modern implementations use **STDIO** and **Streamable HTTP**.)*

---

## 6. MCP vs Function Calling vs LangChain / LangGraph

| Technology | Responsibility |
| --- | --- |
| **Function Calling** | LLM API feature where the model requests a function + arguments |
| **MCP** | Open protocol for discovering & communicating with external tool/context servers |
| **LangChain** | Building blocks (prompts, chat models, retrievers, parsers) |
| **LangGraph** | Stateful graph orchestration (nodes, edges, cycles, checkpointing) |

**How MCP + Function Calling work together:**
An AI Host uses **MCP** (`tools/list`) to discover tools from servers → passes those schemas to the LLM via **Function Calling** → when the LLM requests a tool, the **MCP Client** sends `tools/call` to the **MCP Server** → returns the result to the LLM.

---

## 7. MCP Security Essentials

Using MCP does **not** automatically make an integration secure:
- Enforce **authentication & authorization** (especially on remote HTTP MCP servers).
- Follow **least privilege** and validate all tool arguments.
- Require **user consent / HITL** before destructive or sensitive operations (e.g., `delete_patient_record()`).
- **Treat external resource content as untrusted** (defend against indirect prompt injection).
- Maintain **audit logs** and avoid leaking sensitive PII.

---

## 8. Top Interview Questions & Model Answers

**Q1. What is MCP?**
> MCP (Model Context Protocol) is an open protocol that standardizes how AI applications connect to external systems providing tools, resources, and prompt templates.

**Q2. What are the three main MCP components?**
> **MCP Host** (the AI application), **MCP Client** (protocol connector inside the host), and **MCP Server** (exposes external capabilities).

**Q3. What are the three core capabilities an MCP Server can expose?**
> **Tools** (executable actions), **Resources** (URI-addressed context/data), and **Prompts** (reusable prompt templates).

**Q4. What are the main MCP transports?**
> **STDIO** for local subprocess communication (`stdin`/`stdout`) and **Streamable HTTP** for remote/hosted MCP servers.

**Q5. How do MCP and Function Calling differ, and how do they work together?**
> Function Calling is an LLM capability for emitting structured tool requests, while MCP is a connectivity protocol for discovering and calling external servers. Hosts discover tools via MCP and expose them to the LLM through Function Calling.

**Q6. Does MCP automatically guarantee security?**
> No. Applications and servers must still implement authentication, authorization, least-privilege permissions, input validation, user consent, and protection against untrusted external content.

---

## 9. Self-Check Quiz

<details>
<summary>1. What is MCP?</summary>
An open protocol for connecting AI applications to external tools, resources, and prompts.
</details>

<details>
<summary>2. What are the three main architectural components?</summary>
MCP Host, MCP Client, and MCP Server.
</details>

<details>
<summary>3. Which MCP capability performs an operation?</summary>
Tool.
</details>

<details>
<summary>4. Which MCP capability provides reusable instructions?</summary>
Prompt.
</details>

<details>
<summary>5. What message format does MCP use?</summary>
JSON-RPC 2.0.
</details>

<details>
<summary>6. Which transport is commonly used for local process communication?</summary>
STDIO.
</details>

<details>
<summary>7. What is the difference between MCP and Function Calling?</summary>
MCP is a communication protocol for external connectivity; Function Calling is an LLM capability for requesting functions.
</details>

<details>
<summary>8. Does MCP automatically guarantee secure tool execution?</summary>
No — authentication, authorization, validation, and user consent are still required.
</details>
