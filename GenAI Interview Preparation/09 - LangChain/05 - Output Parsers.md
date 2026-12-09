# Output Parsers

![LangChain Output Parsers, Structured Output & Backend Validation](./output-parsers-diagram.svg)

> **Core Idea:** **Output Parsers** convert raw LLM responses (`AIMessage` text, JSON, lists) into application-ready Python objects (`str`, `dict`, `list`, Pydantic models)—while **`model.with_structured_output()`** uses native provider schemas, and **backend code** must still validate business rules.

---

## 1. What is an Output Parser?

An Output Parser transforms model output into a predictable data representation for your backend.
- **Parsing** converts output format (`AIMessage` → `dict` or `AppointmentRequest`).
- **Validation** checks whether the parsed data satisfies schema rules and business constraints.

---

## 2. Core Output Parsers

| Parser | Output Type | Best For |
| :--- | :--- | :--- |
| **`StrOutputParser`** | `str` | Extracting plain text from an `AIMessage` in LCEL chains |
| **`JsonOutputParser`** | `dict` / `list` | Flexible JSON parsing |
| **`PydanticOutputParser`** | Typed Pydantic model | Strict schema/type validation + `get_format_instructions()` |
| **`CommaSeparatedListOutputParser`** | `list[str]` | Parsing comma-separated items (`"Cardiology, Dermatology"`) |
| **`XMLOutputParser`** | Structured dict | Parsing XML-tagged responses |

---

## 3. `StrOutputParser` & `JsonOutputParser`

### `StrOutputParser`
```python
from langchain_core.output_parsers import StrOutputParser

chain = prompt | model | StrOutputParser()
text = chain.invoke({"topic": "RAG"})  # Returns plain str instead of AIMessage
```

### `JsonOutputParser`
```python
from langchain_core.output_parsers import JsonOutputParser

parser = JsonOutputParser()
chain = prompt | model | parser

result = chain.invoke({"question": "Give a cardiology appointment example."})
print(result["department"])  # Accesses Python dict
```
*(Limitation: `JsonOutputParser` does not guarantee valid JSON or required fields on its own—malformed JSON still raises parsing errors.)*

---

## 4. `PydanticOutputParser`

**Pydantic** defines strongly-typed schemas and validates types/constraints at runtime:

```python
from pydantic import BaseModel
from typing import Literal
from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import PromptTemplate

class AppointmentRequest(BaseModel):
    patient_name: str
    department: str
    priority: Literal["Low", "Medium", "High"]

parser = PydanticOutputParser(pydantic_object=AppointmentRequest)

prompt = PromptTemplate.from_template(
    """Extract appointment info.
Patient info: {patient_information}
{format_instructions}"""
)

chain = prompt | model | parser
result = chain.invoke({
    "patient_information": "Rahul wants a high priority cardiology appointment.",
    "format_instructions": parser.get_format_instructions()
})

print(result.patient_name, result.department, result.priority)
```

---

## 5. `JsonOutputParser` vs `PydanticOutputParser`

| Feature | `JsonOutputParser` | `PydanticOutputParser` |
| :--- | :--- | :--- |
| **Return Type** | Python `dict` | Typed Pydantic model instance |
| **Access** | `result["department"]` | `result.department` |
| **Schema Validation** | Minimal | Enforces field types, enums (`Literal`), and required keys |

---

## 6. Output Parsers vs `model.with_structured_output()`

| Approach | How It Works |
| :--- | :--- |
| **Output Parser** | Injects formatting instructions into the prompt and parses the text *after* generation |
| **`model.with_structured_output(Schema)`** | Uses provider-native Structured Outputs / Tool Calling to constrain generation *during* decoding |

```python
structured_model = model.with_structured_output(AppointmentRequest)
result = structured_model.invoke("Rahul wants a high priority cardiology appointment.")
```

---

## 7. Production Error Handling & Business Validation

`LLM Response` → `Parsing` → `Schema Validation` *(if invalid: error / bounded retry)* → **Backend Business Rule Validation** → `Authorized DB Operation`

> **Critical Rule:** Pydantic validates **structure and types**, not **factual truth**. Even if the LLM returns valid schema-compliant data, your backend must verify in the database that the doctor exists, the slot is free, and the user is authorized.

---

## 8. Important Interview Questions (with Answers)

1. **What is an Output Parser in LangChain?**
   A component that converts raw LLM responses into structured application data (`str`, `dict`, `list`, or Pydantic objects).
2. **What is `StrOutputParser`?**
   Extracts the text `.content` from an `AIMessage` into a plain Python string.
3. **What is the difference between `JsonOutputParser` and `PydanticOutputParser`?**
   `JsonOutputParser` returns an unvalidated `dict`; `PydanticOutputParser` validates fields, types, and constraints into a typed Pydantic model instance.
4. **Does an Output Parser guarantee factual correctness?**
   No—it only parses/validates structure. Business rules and factual checks must still happen in backend code.
5. **What is the difference between Structured Outputs and Output Parsers?**
   `model.with_structured_output()` constrains generation at the model/API level; Output Parsers parse the generated text afterward.
6. **Why is Pydantic useful in GenAI backends?**
   It enforces strict types, enums, and required fields on LLM outputs before they reach downstream services or databases.

---

## 9. Key Takeaway

Use **`StrOutputParser`** for text chains, **`PydanticOutputParser` / `with_structured_output()`** for typed data extraction, and **deterministic backend validation** before executing any real operation.

---

## 10. Self-Check Quiz

1. **What is the main purpose of an Output Parser?**
   - **Answer:** Convert raw LLM output into application-friendly structured data
2. **Which parser extracts plain text from an `AIMessage`?**
   - **Answer:** `StrOutputParser`
3. **What does `JsonOutputParser` generally return?**
   - **Answer:** A Python dictionary (`dict`)
4. **What does `PydanticOutputParser` use?**
   - **Answer:** A Pydantic schema/model
5. **Does valid JSON guarantee that its information is true?**
   - **Answer:** No
6. **What does `model.with_structured_output()` do?**
   - **Answer:** Configures schema-constrained structured output at the model/API level
7. **Can Pydantic verify that a doctor exists in your hospital database?**
   - **Answer:** No—backend/database validation is required
8. **What should happen after parsing an appointment request?**
   - **Answer:** Validate business rules and authorization in the backend
