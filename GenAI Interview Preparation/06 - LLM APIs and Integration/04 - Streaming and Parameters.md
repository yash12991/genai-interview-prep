# Streaming and Generation Parameters

![LLM Streaming (SSE) & Generation Parameters](./streaming-parameters-diagram.svg)

> **Core Idea:** When calling an LLM API, you control **(1) how the model samples tokens** (`temperature`, `top_p`, `top_k`, `max_completion_tokens`, `stop`) and **(2) how your app receives them** (full response vs **streaming** via SSE).

---

## 1. Normal Response vs Streaming

- **Normal (Non-Streaming):** The backend waits until the entire response is generated before returning it.
- **Streaming:** The backend receives and forwards small token chunks incrementally as they are generated.

> **Important:** Streaming improves **perceived responsiveness** (lower Time-to-First-Token), though it does not necessarily reduce total end-to-end generation time.

---

## 2. Server-Sent Events (SSE) vs WebSockets

LLM streaming is typically implemented over HTTP using **Server-Sent Events (SSE)**:

```text
data: {"content": "Generative"}
data: {"content": " AI"}
data: {"content": " creates"}
data: [DONE]
```

| Feature | SSE | WebSockets |
| :--- | :--- | :--- |
| **Direction** | Unidirectional (**Server → Client**) | Bidirectional (Two-way) |
| **Protocol** | Standard HTTP | WebSocket protocol (`ws://` / `wss://`) |
| **Best For** | Streaming LLM text responses | Real-time voice, live multiplayer, full-duplex chat |

---

## 3. Streaming in Python (`groq`) & Node.js/Express

### Python (Groq SDK)
```python
stream = client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    messages=[{"role": "user", "content": "Explain RAG"}],
    stream=True
)

for chunk in stream:
    content = chunk.choices[0].delta.content
    if content:
        print(content, end="", flush=True)
```
*(Note: A `chunk` is not guaranteed to be a whole word—it may be a subword fragment or multiple characters.)*

### Node.js & Express SSE Endpoint
```javascript
app.post("/api/chat", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "Question is required" });
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const stream = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: question }],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Streaming failed" });
    } else {
      res.end();
    }
  }
});
```
*(In production, also handle client disconnects, cancellation, and timeouts. Once SSE headers are sent, HTTP status codes cannot be changed.)*

---

## 4. Generation Parameters

### A. `temperature`
Controls randomness by reshaping the next-token probability distribution:
- **Low (`0.0 – 0.3`):** Focused, predictable — good for factual Q&A, extraction, and code.
- **Moderate/High (`0.7 – 1.5+`):** More varied and creative — good for brainstorming and creative writing.
*(Note: Low temperature does not guarantee 100% deterministic or factually correct outputs.)*

### B. `top_p` (Nucleus Sampling)
Keeps the smallest set of top candidate tokens whose **cumulative probability** reaches $p$.
- Example: If `A=50%, B=25%, C=15%, D=10%` and `top_p = 0.75`, only `A` and `B` are retained ($50\% + 25\% = 75\%$).

### C. `top_k`
Keeps a **fixed number ($K$)** of highest-probability candidate tokens (e.g., `top_k = 3` keeps the top 3 tokens).
- *API Note:* `top_k` is supported by some providers (like Gemini), but is **not** a parameter in Groq's Chat Completions API. Always verify provider support.

### D. `max_completion_tokens`
Sets an **upper bound** on the number of tokens the model may generate (not a target—the model may stop earlier at `<EOS>`). Groq prefers `max_completion_tokens` over the deprecated `max_tokens`.

### E. `stop` (Stop Sequences)
Specifies string(s) that immediately halt generation when encountered (e.g., `stop=["6"]`).

### Combined Example & Tuning Tip
```python
response = client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    messages=[{"role": "user", "content": "Explain RAG with an example."}],
    temperature=0.3,
    top_p=0.9,
    max_completion_tokens=300,
    stream=False
)
```
> **Best Practice:** Tune **either** `temperature` **or** `top_p` first—not both at the same time.

---

## 5. Important Interview Questions (with Answers)

1. **What is streaming in LLMs?**
   Delivering generated token chunks incrementally as they are produced instead of waiting for the full response.
2. **What is SSE?**
   Server-Sent Events—an HTTP-based protocol for pushing continuous server-to-client text/event streams.
3. **What is the difference between SSE and WebSockets?**
   SSE is unidirectional (server → client over HTTP); WebSockets are bidirectional full-duplex connections.
4. **What is `temperature`?**
   A sampling parameter controlling randomness: lower values make output more focused; higher values make it more varied.
5. **What is `top_p`?**
   Nucleus sampling—retains the top candidate tokens whose cumulative probability reaches $p$.
6. **What is the difference between `top_k` and `top_p`?**
   `top_k` keeps a fixed count $K$ of top tokens; `top_p` keeps a dynamic number of tokens until cumulative probability reaches $p$.
7. **What does `max_completion_tokens` control?**
   The maximum number of output tokens the model is allowed to generate for that response.
8. **Does streaming make the model generate answers faster?**
   Not necessarily—it improves **perceived responsiveness** by showing partial output immediately.

---

## 6. Key Takeaway

Use **SSE streaming (`stream=True`)** for responsive chat UX, tune **`temperature` or `top_p`** to balance focus vs creativity, and cap costs with **`max_completion_tokens`** and **`stop` sequences**.

---

## 7. Self-Check Quiz

1. **What is the biggest advantage of streaming?**
   - **Answer:** Displays partial output before full completion (improving perceived responsiveness)
2. **Which communication mechanism is commonly used for LLM streaming?**
   - **Answer:** SSE (Server-Sent Events)
3. **Which parameter controls randomness?**
   - **Answer:** `temperature`
4. **What is the difference between `top_k` and `top_p`?**
   - **Answer:** `top_k` uses a fixed number of candidates; `top_p` uses cumulative probability
5. **What does `max_completion_tokens` control?**
   - **Answer:** Maximum generated output tokens
