# Structured Outputs

![Structured Outputs: JSON Schema, Validation & Backend Integration](./structured-outputs-diagram.svg)

> **Core Idea:** **Structured Outputs** constrain an LLM to return data in a predefined format (typically **JSON** matching a **JSON Schema**) so backend systems can parse, validate, and act on it reliably.

---

## 1. What are Structured Outputs?

Instead of returning free-form natural language paragraphs, the model returns predictable, machine-readable data.

**Patient Request:** *"I want to book an appointment with Dr. Sharma tomorrow."*

- **Unstructured Output:** `"The patient wants an appointment with Dr. Sharma tomorrow."` *(Hard for backend code to parse reliably)*
- **Structured Output:**
  ```json
  {
    "intent": "book_appointment",
    "doctor": "Dr. Sharma",
    "date": "2026-12-10"
  }
  ```

---

## 2. Why Structured Outputs Matter

- **Predictable data structure** with consistent field names and types
- **Reliable backend integration** (Node.js, Python, REST APIs)
- **Easier validation** with libraries like **Pydantic** or **Zod**
- **Cleaner automation** for workflows, UI rendering, and DB updates

---

## 3. Common Formats

| Format | Typical Usage |
| :--- | :--- |
| **JSON** | APIs, backend services, data extraction |
| **JSON Schema** | Enforcing strict object structure, types, and required fields |
| **XML** | Legacy enterprise / structured document tags |
| **CSV** | Tabular exports |
| **Markdown** | Human-readable formatted reports |

---

## 4. Prompting for JSON vs API-Enforced Schemas

Simply writing *"Return ONLY valid JSON"* in a prompt is **not enough** for production—LLMs can still wrap JSON in markdown fences, omit fields, or return invalid syntax.

For production reliability, combine:
1. **Provider-supported Structured Outputs** (passing a JSON Schema to OpenAI / Gemini / Anthropic / Groq)
2. **Backend validation** (Pydantic / Zod) + **Business-rule verification**

---

## 5. JSON Schema Example

```json
{
  "type": "object",
  "properties": {
    "intent": { "type": "string" },
    "doctor": { "type": "string" },
    "date": { "type": "string" }
  },
  "required": ["intent", "doctor", "date"],
  "additionalProperties": false
}
```

This enforces that the response is an object containing all 3 required string fields and no extra unexpected keys.

> **Important:** A JSON Schema enforces **structure**, not **business truth** (it won't check if `"Dr. Sharma"` actually exists or is available on `"2026-12-10"`).

---

## 6. JSON Mode vs Structured Outputs (Interview Comparison)

| Feature | JSON Mode | Structured Outputs |
| :--- | :--- | :--- |
| **Guarantee** | Aims to produce **valid JSON syntax** | Enforces a **specific JSON Schema** |
| **Field / Type Enforcement** | Does **not** guarantee exact keys/types | Enforces required keys, types, and enums |
| **Best For** | Flexible JSON generation | Strict backend contracts & extraction |

---

## 7. Backend Integration & Pydantic Validation

### Safe Hospital Booking Flow
1. Frontend sends patient request to backend.
2. Backend calls LLM with Structured Outputs schema.
3. LLM returns JSON.
4. **Pydantic** validates types and schema.
5. **Backend business logic** verifies: doctor exists, date is valid, slot is free, patient is authorized.
6. Database transaction confirms booking.

### Python Example (`Pydantic`)

```python
from pydantic import BaseModel
from typing import Literal

class Appointment(BaseModel):
    intent: Literal["book_appointment"]
    doctor: str
    date: str

data = {
    "intent": "book_appointment",
    "doctor": "Dr. Sharma",
    "date": "2026-12-10"
}

appointment = Appointment.model_validate(data)
print(appointment.doctor)  # Dr. Sharma
```

---

## 8. Structured Outputs vs Function Calling

| Aspect | Structured Outputs | Function Calling |
| :--- | :--- | :--- |
| **Purpose** | Controls the **format of data** returned to the app | Requests **execution of an external tool/function** |
| **Focus** | Data shape & extraction | Taking an action / fetching external data |
| **Example** | Returning `{"intent": "book_appointment", ...}` | Calling `check_availability(doctor, date)` |

They frequently work together in agentic and backend workflows.

---

## 9. Important Interview Questions (with Answers)

1. **What are structured outputs?**
   Constraining an LLM to return data in a predefined format (like JSON matching a schema) so applications can process it reliably.
2. **What is JSON Schema?**
   A specification defining the expected JSON structure, field names, data types, required properties, and validation constraints.
3. **Does prompting for JSON guarantee valid JSON?**
   No. Models can still produce malformed JSON or missing fields—use API-level structured outputs plus backend validation.
4. **What is the difference between JSON Mode and Structured Outputs?**
   JSON Mode ensures syntactically valid JSON; Structured Outputs enforce adherence to a specific JSON Schema.
5. **Why do we use Pydantic?**
   To parse, type-check, and validate JSON data against Python models, catching schema mismatches immediately.
6. **What is the difference between structured outputs and function calling?**
   Structured outputs define the format of returned data; function calling lets the model request execution of an external tool or API.

---

## 10. Key Takeaway

**Structured Outputs** enforce predictable JSON schemas for reliable backend integration—while **Pydantic** and **deterministic backend code** must always validate schemas and enforce business rules.

---

## 11. Self-Check Quiz

1. **What is the main purpose of structured outputs?**
   - **Answer:** Return predictable, machine-readable data formats
2. **What does JSON Schema define?**
   - **Answer:** Expected JSON structure, types, and constraints
3. **Does valid JSON guarantee correct business data?**
   - **Answer:** No (backend must validate business rules)
4. **What is the main difference between function calling and structured outputs?**
   - **Answer:** Function calling requests an operation/tool execution; structured outputs define data format
