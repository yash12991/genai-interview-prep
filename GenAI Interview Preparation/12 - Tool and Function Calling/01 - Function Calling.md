# Function Calling

![Function Calling in LLMs: Request vs Execution](./function-calling-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **Function Calling** lets an LLM recognize when an external operation is needed and emit a structured request (`name` + JSON `arguments`). **Your backend** validates, authorizes, and executes the actual function, then returns the result to the LLM.

---

## 1. What Is Function Calling?

An LLM cannot directly query your database or book an appointment just by generating text. Without function calling, it might hallucinate: *"Your appointment is booked!"* without touching any backend system.

With **Function Calling**:
1. User sends a request (*"Find available cardiologists"*).
2. Backend sends the prompt + **Function Schemas** to the LLM.
3. LLM selects a function and generates structured arguments: `search_doctors(department="cardiology")`.
4. Backend **validates and executes** the function against the database.
5. Backend sends the tool result back to the LLM.
6. LLM generates the final natural-language answer.

---

## 2. Function Schema Anatomy

A **Function Schema** tells the model what tools exist, what they do, and what parameters they require:

```json
{
  "type": "function",
  "name": "search_doctors",
  "description": "Search for doctors by department",
  "parameters": {
    "type": "object",
    "properties": {
      "department": { "type": "string", "description": "Medical department" },
      "location": { "type": "string", "description": "Hospital location" }
    },
    "required": ["department"],
    "additionalProperties": false
  },
  "strict": true
}
```

| Field | Purpose |
| --- | --- |
| `name` | Function identifier |
| `description` | Helps the LLM decide *when* to pick this tool (very important!) |
| `parameters` / `properties` | JSON Schema defining accepted argument types |
| `required` | Mandatory arguments |
| `additionalProperties` | Disallows unexpected keys when `false` |
| `strict` | Enforces strict schema adherence where supported |

---

## 3. Function Calling vs Actual Execution

> [!WARNING]
> **Most Important Distinction:** If the LLM outputs `book_appointment(doctor_id=101, date="2026-12-11", time="10:00")`, **nothing has been booked yet**.

Your backend must still:
1. Authenticate the user and check authorization.
2. Verify the doctor and live slot availability.
3. Validate date/time formats and business rules.
4. Execute the booking inside a **database transaction** (with idempotency if retried).
5. Return the real outcome to the LLM.

---

## 4. Python Example

```python
# 1. Actual backend Python function
def search_doctors(department: str) -> list[str]:
    doctors = {
        "cardiology": ["Dr. Sharma", "Dr. Patil"],
        "dermatology": ["Dr. Mehta", "Dr. Joshi"],
    }
    return doctors.get(department.lower(), [])

# 2. Tool schema sent to the LLM
tool = {
    "type": "function",
    "name": "search_doctors",
    "description": "Find doctors by department",
    "parameters": {
        "type": "object",
        "properties": {"department": {"type": "string"}},
        "required": ["department"],
        "additionalProperties": False,
    },
    "strict": True,
}

# 3. LLM returns tool request -> Backend validates & executes
# Conceptual model output: {"name": "search_doctors", "arguments": {"department": "cardiology"}}
result = search_doctors("cardiology")
print(result)  # ['Dr. Sharma', 'Dr. Patil']
```

---

## 5. Key Comparisons

### Function Calling vs Structured Outputs

| Structured Outputs | Function Calling |
| --- | --- |
| Formats the model's final data output | Requests an external operation/tool |
| Focuses on response JSON shape | Focuses on tool selection + arguments |
| Does not trigger external actions | Application executes the requested tool |

### Function Calling vs API Calling

| Function Calling | API Calling |
| --- | --- |
| LLM selects a tool & outputs arguments | Application sends an HTTP request (`GET /api/doctors`) |
| Happens inside model inference | Happens on the network between backend & services |

---

## 6. Production Safeguards

- Never expose secrets or API keys in prompts/schemas.
- Use a strict **tool allowlist** and validate all arguments.
- Enforce **authentication, authorization**, and **business rules** in backend code.
- Apply **rate limits, timeouts**, and error handling.
- Use **DB transactions**, **idempotency keys**, and **human approval (HITL)** for sensitive mutations (e.g., refunds, bookings).

---

## 7. Top Interview Questions & Model Answers

**Q1. What is function calling in LLMs?**
> A capability where an LLM recognizes that an external tool is needed and emits a structured request (function name + JSON arguments) for the application backend to execute.

**Q2. Does the LLM execute the function itself?**
> No. The LLM only generates the function-call request; the backend validates, authorizes, and executes the code, then returns the result to the model.

**Q3. What is the difference between Function Calling and Structured Outputs?**
> Structured Outputs constrain the LLM's *data response* to a schema, whereas Function Calling lets the LLM *request an external action* with structured arguments.

**Q4. Why is backend validation mandatory even with `strict: true`?**
> `strict: true` only enforces JSON shape—not user permissions, live database availability, or business rules. Arguments can also be wrong or prompt-injected.

---

## 8. Self-Check Quiz

<details>
<summary>1. What does function calling allow an LLM to do?</summary>
Request an external function using structured arguments.
</details>

<details>
<summary>2. Who normally executes the actual function?</summary>
The backend application.
</details>

<details>
<summary>3. What describes the function's name and arguments?</summary>
The function schema.
</details>

<details>
<summary>4. The LLM requests <code>book_appointment</code>. Is the appointment booked?</summary>
No — the backend must validate, authorize, and execute it first.
</details>

<details>
<summary>5. What is the primary difference between Structured Outputs and Function Calling?</summary>
Structured Outputs format data; Function Calling requests an external operation.
</details>

<details>
<summary>6. Why do we validate tool arguments?</summary>
To protect business rules, data integrity, and authorization.
</details>
