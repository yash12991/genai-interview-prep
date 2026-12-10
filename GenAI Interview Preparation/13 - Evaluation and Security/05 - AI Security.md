# AI Security

![AI Security: OWASP Top 10 for LLMs & Production Controls](./ai-security-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **AI Security** protects LLM applications end-to-end—preventing **data leaks**, **excessive agency**, **improper output handling (XSS/SQLi)**, **cross-tenant RAG leakage**, and **resource exhaustion (wallet DoS)** using zero-trust backend controls.

---

## Part 1: Theory & OWASP LLM Security

### 1. Key Threats (OWASP Top 10 for LLM Applications)

| Threat | What Goes Wrong | Mitigation |
| --- | --- | --- |
| **Prompt Injection** | Untrusted text overrides instructions | Delimiters, least-privilege tools, HITL |
| **Sensitive Info Disclosure** | PII, API keys, or other users' data leaked | Input PII redaction, tenant pre-filtering, output secret scan |
| **Excessive Agency** | Agent has dangerous tools (`DROP TABLE`, `refund`) without checks | Tool allowlists, RBAC, HITL confirmation |
| **Improper Output Handling** | Raw LLM output passed to `eval()`, SQL, or `innerHTML` | Parameterized SQL, HTML escaping, Pydantic validation |
| **Supply Chain / Poisoning** | Malicious fine-tuning data, unverified weights, or untrusted MCP servers | Signed/verified artifacts, isolated sandboxes |
| **Unbounded Consumption** | Infinite agent loops or huge prompts spike API bills | Rate limits, `max_tokens`, `recursion_limit`, per-user quotas |

### 2. Multi-Tenant RAG Security (Crucial Interview Topic)
Never retrieve documents across all tenants and ask the LLM in the prompt to *"ignore documents the user shouldn't see."*
- **Always pre-filter at retrieval time** using authenticated `tenant_id` and `role` metadata in your vector database query so unauthorized chunks **never enter the context window**.

---

## Part 2: Practical Coding & Implementation

### Multi-Tenant RAG Filter + Parameterized Output Handling (Python)

```python
import html
from dataclasses import dataclass

@dataclass
class AuthUser:
    user_id: str
    tenant_id: str
    role: str  # e.g., "patient" or "staff"

def build_vector_filter(user: AuthUser) -> dict:
    """Enforce tenant + role isolation BEFORE documents enter LLM context."""
    allowed_visibility = ["public", "staff"] if user.role == "staff" else ["public"]
    return {
        "tenant_id": user.tenant_id,
        "visibility": {"$in": allowed_visibility},
    }

def safe_render_html(llm_output: str) -> str:
    """Prevent XSS if LLM output is ever rendered in an HTML context."""
    return html.escape(llm_output, quote=True)

# Demo
patient = AuthUser(user_id="u-12", tenant_id="hosp-mumbai", role="patient")
print(build_vector_filter(patient))
# {'tenant_id': 'hosp-mumbai', 'visibility': {'$in': ['public']}}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. What is "Excessive Agency" in AI Security?**
> Granting an LLM agent overly broad tools, permissions, or autonomy (e.g., write/delete/payment APIs without RBAC or human confirmation), so a hallucination or injection causes real damage.

**Q2. How do you prevent cross-tenant data leakage in a RAG system?**
> Enforce document-level ACLs via metadata **pre-filtering** in the vector database query (`tenant_id`, `role`) using the backend-verified user identity, never via prompt instructions.

**Q3. Why is "Improper Output Handling" dangerous?**
> If an app passes raw LLM output directly into SQL queries, shell commands, `eval()`, or unescaped HTML (`innerHTML`), an attacker can trigger SQL injection, RCE, or XSS through the model.

<details>
<summary>Quick Quiz 1: Should authorization happen before or after vector retrieval?</summary>
Before/during vector retrieval (pre-filtering), so unauthorized chunks never enter the LLM context window.
</details>

<details>
<summary>Quick Quiz 2: How do you prevent unbounded token/cost consumption by an agent?</summary>
Set rate limits, max_tokens, tool call caps, timeouts, and LangGraph recursion_limit.
</details>
