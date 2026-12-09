# Gemini API (Deep Dive)

![Google Gemini API: Architecture, SDKs & Capabilities](./gemini-api-diagram.svg)

> **Core Idea:** **Gemini** is Google's multimodal AI model family, and the **Gemini API** (via the unified `google-genai` / `@google/genai` SDKs) lets backend applications send text, images, audio, video, and documents to Gemini models, enforce structured JSON outputs, and orchestrate function calling.

---

## 1. Key Terminology

| Term | Meaning |
| :--- | :--- |
| **Gemini** | Google's family of multimodal AI models |
| **Gemini API** | Network interface for accessing Gemini models |
| **Google AI Studio** | Web platform for testing prompts and creating API keys |
| **Google Gen AI SDK** | Current unified official libraries (`google-genai` in Python, `@google/genai` in Node.js) |

---

## 2. Gemini Model Categories

| Category | Typical Use Case |
| :--- | :--- |
| **Flash** | Fast responses, low latency, high-throughput apps (e.g., FAQ chatbots) |
| **Pro** | Complex reasoning, deep document analysis, coding |
| **Specialized** | Dedicated media generation (image/video models) |

> **Interview Tip:** Never pick a model by name alone—evaluate **quality, latency, cost, context window, supported modalities, and rate limits** against your workload.

---

## 3. Authentication & Security

1. Generate an API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Store it in a backend environment variable:
   ```env
   GEMINI_API_KEY=your_secret_key
   ```
3. For raw REST calls, Gemini uses the `x-goog-api-key` header (unlike OpenAI's `Authorization: Bearer ...` header):
   ```http
   x-goog-api-key: YOUR_API_KEY
   ```

> **Security Rule:** Never expose `GEMINI_API_KEY` in frontend JavaScript or public repositories.

---

## 4. Python Integration (`google-genai`)

*(Note: Use the current unified `google-genai` SDK rather than the legacy `google-generativeai` package.)*

```bash
pip install -U google-genai
```

```python
from google import genai

# Reads GEMINI_API_KEY from environment automatically
client = genai.Client()

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Explain Retrieval-Augmented Generation."
)

print(response.text)
```

---

## 5. Node.js & Express Backend Integration (`@google/genai`)

```bash
npm install @google/genai express
```

```javascript
import express from "express";
import { GoogleGenAI } from "@google/genai";

const app = express();
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post("/chat", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "Valid question is required" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: question,
    });

    return res.json({ answer: response.text });
  } catch (error) {
    console.error("Gemini error:", error);
    return res.status(500).json({ error: "Failed to generate response" });
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));
```

---

## 6. Two Important Gemini API Interfaces

| Feature | GenerateContent API | Interactions API |
| :--- | :--- | :--- |
| **Role** | Established content-generation interface | Newer unified interface for interactions & agent workflows |
| **Input Field** | `contents` (`role` + `parts`) | `input` |
| **Text Output** | `response.text` | `interaction.output_text` |
| **REST Endpoint** | `POST /v1beta/models/{model}:generateContent` | `client.interactions.create(...)` |

### GenerateContent REST Body Structure
```json
{
  "contents": [
    {
      "role": "user",
      "parts": [{ "text": "Explain RAG." }]
    }
  ]
}
```

### Interactions API Python Example
```python
from google import genai

client = genai.Client()
interaction = client.interactions.create(
    model="gemini-2.5-flash",
    input="Explain how RAG works."
)
print(interaction.output_text)
```

---

## 7. Multimodal Capabilities

Gemini supports multimodal inputs (depending on the selected model):
- **Images:** Visual Q&A, OCR, extracting fields from uploaded hospital bills
- **Audio:** Speech understanding, transcription, audio analysis
- **Video:** Video summarization and event understanding
- **Documents (PDFs):** Long-document analysis and structured extraction

*(Always verify extracted numbers/fields—e.g., bill totals—before using them for financial or medical decisions.)*

---

## 8. System Instructions & Generation Config

```python
from google import genai
from google.genai import types

client = genai.Client()

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="How can I book an appointment?",
    config=types.GenerateContentConfig(
        system_instruction="You are a helpful hospital assistant. Answer in simple English.",
        temperature=0.3,
        max_output_tokens=300
    )
)
print(response.text)
```

| Parameter | Purpose |
| :--- | :--- |
| `temperature` | Controls randomness/creativity |
| `top_p` | Nucleus sampling probability mass |
| `top_k` | Restricts selection to top-$k$ candidate tokens |
| `max_output_tokens` | Caps response length |
| `stop_sequences` | Strings that halt generation |

---

## 9. Structured Outputs & Function Calling

### A. Structured Outputs (`response_schema`)
```python
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Extract the appointment type from: Cardiology consultation.",
    config=types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema={
            "type": "OBJECT",
            "properties": {
                "appointment_type": {"type": "STRING"}
            },
            "required": ["appointment_type"]
        }
    )
)
print(response.text)
```
*(The SDK also supports Pydantic models directly for `response_schema`.)*

### B. Function Calling Flow
1. User asks: *"Is Dr. Sharma available tomorrow?"*
2. Gemini decides a tool is needed and returns a function call request (`check_doctor_availability(doctor_name, date)`).
3. **Your backend** validates arguments, checks auth/permissions, and queries the database.
4. Backend sends the tool result back to Gemini.
5. Gemini generates the final user-facing answer.

> **Important:** Gemini **suggests** the function call; **your backend executes it**. Never give an LLM direct, unrestricted database access.

---

## 10. Gemini vs OpenAI API (Developer Comparison)

| Feature | OpenAI | Gemini |
| :--- | :--- | :--- |
| **Model Family** | GPT | Gemini |
| **Python SDK** | `openai` | `google-genai` |
| **Node.js SDK** | `openai` | `@google/genai` |
| **Env Variable** | `OPENAI_API_KEY` | `GEMINI_API_KEY` |
| **REST Auth Header** | `Authorization: Bearer ...` | `x-goog-api-key: ...` |
| **Modern Interface** | Responses API | Interactions API |
| **Established Interface** | Chat Completions | GenerateContent |
| **Multimodal / Tools / JSON** | Supported | Supported |

---

## 11. Important Interview Questions (with Answers)

1. **What is the difference between Gemini and Google AI Studio?**
   Gemini is Google's AI model family; Google AI Studio is the web platform for prototyping prompts and managing Gemini API keys.
2. **Which official SDKs should be used for new Gemini integrations?**
   `google-genai` (Python) and `@google/genai` (Node.js), replacing the older `google-generativeai` package.
3. **What is the difference between `GenerateContent` and `Interactions` APIs?**
   `GenerateContent` is the established generation API using `contents` and `response.text`; `Interactions` is the newer unified interface (`interactions.create`) designed for multi-turn/agent workflows using `input` and `output_text`.
4. **How does REST authentication differ between Gemini and OpenAI?**
   Gemini REST calls typically use `x-goog-api-key`, whereas OpenAI uses `Authorization: Bearer <key>`.
5. **Who executes a function requested via Gemini function calling?**
   The application backend validates permissions/arguments and executes the function—never the model itself.
6. **How would you choose between Gemini and OpenAI in production?**
   Evaluate output quality on your actual task, latency, pricing, context window, multimodal support, tool-calling reliability, and rate limits.

---

## 12. Key Takeaway

The **Gemini API** (`google-genai` / `@google/genai`) provides native multimodal input, system instructions, schema-enforced structured outputs, and function calling—while **backend code** must always hold API keys, validate outputs, and execute authorized tools.

---

## 13. Self-Check Quiz

1. **Which package is used for the current unified Gemini Python SDK?**
   - **Answer:** `google-genai`
2. **Which Node.js package is used?**
   - **Answer:** `@google/genai`
3. **What is the purpose of `GenerateContent`?**
   - **Answer:** Generate model output (text/multimodal) from `contents`
4. **What does `response.text` provide in a typical text generation request?**
   - **Answer:** The generated text string
5. **What is multimodal AI?**
   - **Answer:** AI that processes multiple data modalities (text, images, audio, video)
6. **Who executes a function requested by the model?**
   - **Answer:** The application backend
7. **What is the main difference between structured output and function calling?**
   - **Answer:** Structured output formats returned data; function calling requests an external operation
8. **Where should the Gemini API key be kept?**
   - **Answer:** Backend environment variable or secret manager
