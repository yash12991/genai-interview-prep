# Tool Execution

![Safe Tool Execution: Registry, Validation & Loops](./tool-execution-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **Tool Execution** is the backend pipeline that receives a model's tool-call request, verifies it against a **Tool Registry**, validates schema and business rules, enforces permissions, executes the function safely, and returns a structured result to the LLM.

---

## 1. Function Calling vs Tool Execution

| Concept | Responsibility |
| --- | --- |
| **Function Calling** | LLM requests a function + arguments |
| **Tool Execution** | Backend validates, authorizes, and runs the function |
| **Tool Result** | Backend returns structured output (or controlled error) |
| **Agent** | Inspects result and decides next step |

---

## 2. Tool Registry (Allowlist Pattern)

A **Tool Registry** maps allowed tool names to their actual implementations so an LLM can never execute arbitrary functions:

```python
def search_doctors(department: str) -> list[str]:
    return ["Dr. Sharma", "Dr. Patil"]

def check_availability(doctor_id: int, date: str) -> list[str]:
    return ["10:00", "11:00"]

TOOL_REGISTRY = {
    "search_doctors": search_doctors,
    "check_availability": check_availability,
}

# Safe dispatch
tool = TOOL_REGISTRY.get(tool_name)
if not tool:
    raise ValueError(f"Unregistered tool: {tool_name}")
result = tool(**validated_args)
```

---

## 3. Schema Validation vs Business-Rule Validation

An LLM can produce syntactically valid JSON with semantically invalid data (e.g., `doctor_id: -100`, `date: "yesterday"`).

```python
from pydantic import BaseModel, Field
from datetime import date

class AvailabilityRequest(BaseModel):
    doctor_id: int = Field(gt=0)
    date: date

req = AvailabilityRequest.model_validate({
    "doctor_id": 101,
    "date": "2026-12-11",
})
```

> [!WARNING]
> **Schema validation ≠ Business-rule validation.** Pydantic verifies types and constraints (`doctor_id > 0`), while your backend must still verify that the doctor exists, belongs to the right department, the slot is still open, and the user is authorized.

---

## 4. Six-Stage Tool Execution Lifecycle

1. **Receive Request:** Parse `tool_name` and `arguments` from the LLM response.
2. **Identify Tool:** Look up `tool_name` in `TOOL_REGISTRY` (reject if missing).
3. **Validate Arguments:** Check Pydantic schema + domain/business rules.
4. **Check Permissions:** Verify authentication, RBAC role, and HITL approval if needed.
5. **Execute Tool:** Run DB query / API call (with timeout, DB transaction, and idempotency key).
6. **Return Result:** Send structured JSON result (or controlled error) back to the LLM.

---

## 5. Tool Calling Loop & Parallel Execution

An agent often chains multiple tools in a **Tool Calling Loop**:

`LLM requests search_doctors() → Backend executes → LLM requests check_availability() → Backend executes → LLM asks user to confirm → book_appointment()`

Always enforce **max tool calls**, **execution timeouts**, and **retry limits** so loops cannot run indefinitely.

### Parallel vs Dependent Calls
- **Parallel:** Independent calls (e.g., searching Cardiology and Dermatology simultaneously) can execute concurrently to reduce latency.
- **Sequential:** Dependent calls (e.g., `check_availability` → confirm → `book_appointment`) must run in order, and `book_appointment` must **recheck availability inside a DB transaction** in case another user booked the slot.

---

## 6. Error Handling & Production Controls

### Controlled Errors
Never expose stack traces, SQL queries, or credentials to the LLM or user. Return structured error payloads so the LLM can recover or explain gracefully:

```json
{
  "status": "error",
  "error_code": "DATABASE_UNAVAILABLE",
  "message": "Availability could not be checked."
}
```

### Four Essential Production Controls
1. **Idempotency Keys:** Prevent duplicate bookings/payments when a timed-out request is retried.
2. **Human-in-the-Loop (HITL):** Require user confirmation before bookings, refunds, or cancellations.
3. **RBAC Tool Permissions:** Enforce who can call each tool (e.g., patients can search doctors; only billing staff can issue refunds) independently of the LLM prompt.
4. **Logging & Monitoring:** Log `tool_name`, `request_id`, `status`, `duration_ms`, and `retry_count` (without leaking sensitive PII).

---

## 7. Top Interview Questions & Model Answers

**Q1. What is a Tool Registry and why is it important?**
> A Tool Registry is an explicit allowlist mapping permitted tool names to backend functions. It prevents the LLM from invoking arbitrary or unsafe functions.

**Q2. What is the difference between Pydantic schema validation and business-rule validation?**
> Schema validation checks JSON structure, types, and field constraints (e.g., `doctor_id > 0`). Business-rule validation checks live system state—such as whether the doctor exists, the slot is unbooked, and the user has permission.

**Q3. When can tools run in parallel vs sequentially?**
> Independent read operations (like searching two departments) can run in parallel to save latency. Dependent operations (checking availability before booking) must run sequentially, with a live recheck inside a transaction on commit.

**Q4. Why is idempotency important in tool execution?**
> If a booking or payment succeeds on the server but the response times out, an agent retry without an idempotency key could create duplicate bookings or double charges.

**Q5. How should tool errors be returned to an LLM?**
> Return a clean, structured error object (`status`, `error_code`, safe `message`) without internal stack traces or credentials, allowing the LLM to retry safely or inform the user.

---

## 8. Self-Check Quiz

<details>
<summary>1. What is a Tool Registry?</summary>
A mapping of allowed tool names to their backend function implementations.
</details>

<details>
<summary>2. Why should arbitrary LLM-generated function names not be executed?</summary>
They may be unregistered, unintended, or unsafe.
</details>

<details>
<summary>3. What does Pydantic validation primarily check?</summary>
Input structure, data types, and declared field constraints (not live database business rules).
</details>

<details>
<summary>4. What is a Tool Calling Loop?</summary>
Repeated tool request → backend execution → result return → next model decision until completion.
</details>

<details>
<summary>5. When should tools run in parallel?</summary>
When the operations are independent and supported by the provider.
</details>

<details>
<summary>6. What does idempotency help prevent?</summary>
Duplicate side effects (like double bookings or charges) from retried requests.
</details>

<details>
<summary>7. Who enforces user permissions?</summary>
The backend application (independently of the LLM prompt).
</details>
