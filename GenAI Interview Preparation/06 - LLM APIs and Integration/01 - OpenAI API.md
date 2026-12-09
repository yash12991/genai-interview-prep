# OpenAI API (Deep Dive)

![OpenAI API: Backend Architecture, Responses API & Reliability](./openai-api-diagram.svg)

> **Core Idea:** The **OpenAI API** lets your backend communicate with OpenAI models (e.g., GPT) over HTTPS/SDKs without hosting or training models yourself—using **Responses API** (`/v1/responses`) as the modern unified interface.

---

## 1. API vs SDK & ChatGPT vs OpenAI API

### ChatGPT vs OpenAI API
| ChatGPT | OpenAI API |
| :--- | :--- |
| Ready-to-use consumer application | Developer interface for custom apps |
| Users interact through ChatGPT's UI | Your backend sends programmatic requests |
| OpenAI manages UX & product features | You own auth, DB, RAG, tools, and UI |

### API vs SDK
- **API:** The HTTP/JSON interface (`POST https://api.openai.com/v1/responses`).
- **SDK:** Official library (`pip install openai` / `npm install openai`) that wraps HTTP requests, auth headers, and response parsing.
- **Important:** Using the SDK does **not** mean the model runs locally on your server—requests still travel over HTTPS to OpenAI's infrastructure.

---

## 2. Authentication & API Key Security

Authentication uses an HTTP Bearer token header:
```http
Authorization: Bearer YOUR_API_KEY
```

Store credentials in server-side `.env` or a secret manager (never commit `.env` to Git):
```env
OPENAI_API_KEY=your_secret_api_key
```

```python
import os
api_key = os.getenv("OPENAI_API_KEY")
```

> **Security Rule:** **Never** expose `OPENAI_API_KEY` in React, browser JS, or mobile apps. If exposed, revoke/rotate the key immediately and audit usage.

---

## 3. Responses API vs Chat Completions API

OpenAI recommends the **Responses API** for new integrations (unified interface for text, multimodal inputs, built-in tools, and multi-turn workflows), while **Chat Completions** remains supported.

| Feature | Chat Completions | Responses API (Recommended) |
| :--- | :--- | :--- |
| **Endpoint** | `/v1/chat/completions` | `/v1/responses` |
| **Input** | `messages` array | `instructions` + `input` |
| **Output** | `choices` array | Typed output items |
| **Text Helper** | `choices[0].message.content` | `response.output_text` |
| **Tools / Multimodal** | Supported | Unified interface + built-in tools |

---

## 4. Python Integration (`openai` SDK)

```bash
pip install openai
```

### Modern Responses API
```python
from openai import OpenAI

client = OpenAI()  # Reads OPENAI_API_KEY from environment

response = client.responses.create(
    model="gpt-4.1-mini",
    instructions="You are a helpful GenAI tutor.",
    input="Explain Retrieval-Augmented Generation."
)

print(response.output_text)
```

### Established Chat Completions Style
```python
completion = client.chat.completions.create(
    model="gpt-4.1-mini",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Explain RAG."}
    ]
)
print(completion.choices[0].message.content)
```

---

## 5. Node.js & Express Backend Integration

```bash
npm install openai express
```

```javascript
import OpenAI from "openai";
import express from "express";

const app = express();
app.use(express.json());

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post("/chat", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "Question is required" });
    }

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions: "You are a helpful assistant.",
      input: question,
    });

    res.json({ answer: response.output_text });
  } catch (error) {
    console.error("OpenAI API error:", error);
    res.status(500).json({ error: "AI request failed" });
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));
```

*(In production, also add auth, rate limiting, request-size limits, timeouts, and structured logging.)*

---

## 6. Understanding the API Response & Token Usage

The API returns a structured JSON object—not just a raw string:

```json
{
  "id": "resp_example",
  "object": "response",
  "status": "completed",
  "output": [
    {
      "type": "message",
      "role": "assistant",
      "content": [{ "type": "output_text", "text": "An LLM is..." }]
    }
  ],
  "usage": {
    "input_tokens": 20,
    "output_tokens": 15,
    "total_tokens": 35
  }
}
```

Tracking `usage` (`input_tokens` + `output_tokens`) is critical for monitoring and controlling API costs.

---

## 7. Error Handling & Exponential Backoff

| Status | Meaning | Action |
| :--- | :--- | :--- |
| `400` | Invalid request | Fix parameters / input payload |
| `401` | Authentication failure | Check `OPENAI_API_KEY` (do **not** retry) |
| `403` | Permission denied | Verify project / model permissions |
| `404` | Not found | Check endpoint or model ID |
| `429` | Rate limit or exhausted quota | Retry with **exponential backoff** (if rate-limited) |
| `500` / `503` | Server error / unavailable | Retry with bounded exponential backoff |

**Exponential Backoff:** Wait progressively longer between transient retries (`1s → 2s → 4s → 8s`), with a max retry cap, while respecting server `Retry-After` headers.

---

## 8. Important Interview Questions (with Answers)

1. **What is the difference between an API and an SDK?**
   An API defines the communication contract (endpoints/JSON); an SDK is a language-specific library that wraps HTTP calls, auth, and response parsing.
2. **Why must OpenAI calls go through a backend rather than React directly?**
   To protect the secret `OPENAI_API_KEY`, enforce user authentication, validate inputs, apply rate limits, and control access to private tools/databases.
3. **What is the Responses API and how does it differ from Chat Completions?**
   Responses (`/v1/responses`) is OpenAI's newer unified interface using `instructions`, `input`, and `response.output_text`, supporting built-in tools and multimodal workflows; Chat Completions (`/v1/chat/completions`) uses `messages` and `choices[0].message.content`.
4. **How do you handle `429` or `503` errors in production?**
   Use `try/catch`, timeouts, and bounded retries with exponential backoff (`1s → 2s → 4s...`), while never retrying permanent errors like `401`.
5. **Does using the OpenAI SDK mean the model runs on your server?**
   No—the model runs on OpenAI's cloud infrastructure and communicates over HTTPS.

---

## 9. Key Takeaway

Keep **`OPENAI_API_KEY` strictly on the backend**, use the **Responses API** (`client.responses.create`) for new projects, monitor **`usage` tokens**, and wrap calls in **timeouts, validation, and exponential backoff**.

---

## 10. Self-Check Quiz

1. **Which API is recommended for new OpenAI model integrations?**
   - **Answer:** Responses API
2. **Where should an OpenAI API key be stored?**
   - **Answer:** Backend environment variable or secret manager
3. **What does the SDK provide?**
   - **Answer:** A convenient programming library to communicate with the API
4. **Which property conveniently extracts text from a Responses API result?**
   - **Answer:** `response.output_text`
5. **What does HTTP status `429` commonly indicate?**
   - **Answer:** Rate limit or quota issue
6. **What is exponential backoff?**
   - **Answer:** Increasing retry delays progressively (`1s → 2s → 4s → 8s`)
7. **Does using the OpenAI API mean the model runs on your backend server?**
   - **Answer:** No
