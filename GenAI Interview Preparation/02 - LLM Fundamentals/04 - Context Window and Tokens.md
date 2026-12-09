# Context Window and Tokens

![Tokens & Context Window Allocation](./context-window-tokens-diagram.svg)

> **Core Idea:** LLMs do not process raw words—they process **tokens**. The **context window** is the maximum number of tokens a model can hold and process in a single request.

---

## 1. What are Tokens?

A **token** is the fundamental unit of text processed by an LLM. Depending on the tokenizer, a token can be:
- A complete word (`" love"`)
- Part of a word / subword (`"Un"`, `"believ"`, `"able"`)
- A punctuation mark (`"."`)
- A number, space, or symbol

```text
Input:  "I love programming."
Tokens: ["I", " love", " programming", "."]   → 4 tokens

Input:  "Unbelievable"
Tokens: ["Un", "believ", "able"]             → 3 tokens
```

*(Note: Splits above are illustrative; exact splits depend on the model's tokenizer. Rule of thumb in English: ~1 token ≈ 0.75 words, or ~4 characters.)*

> **Important:** One token does **not** always equal one word.

---

## 2. Why Do LLMs Use Tokens Instead of Words?

Using whole words would create an unmanageably massive vocabulary across all languages, slang, typos, and code. Subword tokenization solves this by:
- Breaking rare or unfamiliar words into known subword pieces
- Handling multiple languages, numbers, and code symbols cleanly
- Keeping a fixed, manageable vocabulary size (e.g., 32k–128k token IDs)
- Representing text efficiently as numerical token IDs

---

## 3. What is a Context Window?

A **context window** is the maximum amount of tokenized information an LLM can consider in a single request/generation pass—think of it as the model's **working memory**.

It includes:
- System & developer instructions
- User messages
- Conversation history
- Retrieved RAG documents
- Tool / function outputs
- Generated response tokens

### Illustrative 8,000-Token Context Window

| Content | Tokens |
| :--- | :--- |
| System instructions | `500` |
| Conversation history | `2,000` |
| User prompt | `500` |
| Retrieved RAG documents | `3,000` |
| Available output budget | `2,000` |
| **Total** | **`8,000`** |

*(Exact limits and accounting rules vary by model and API provider.)*

---

## 4. Input Tokens vs Output Tokens

| Aspect | Input Tokens | Output Tokens |
| :--- | :--- | :--- |
| **Direction** | Sent **to** the model | Generated **by** the model |
| **Examples** | System prompt, user query, history, RAG chunks | Model's generated response |
| **Pricing & Latency** | Usually cheaper per token; processed in parallel | Usually more expensive; generated sequentially (one by one) |

---

## 5. What Happens When the Context Window Is Exceeded?

If total tokens exceed the model's limit, the API request fails (context length exceeded error), or older tokens get dropped.

### Production Solutions
1. **Truncation:** Drop oldest or least important messages.
2. **Summarization:** Periodically summarize older conversation turns into a compact summary.
3. **Chunking:** Split large documents into smaller pieces.
4. **RAG (Retrieval-Augmented Generation):** Retrieve only the top-$k$ relevant chunks instead of stuffing entire documents into the prompt.
5. **Sliding-Window History Management:** Keep only the last $N$ turns plus system instructions.

---

## 6. Context Window vs Memory (Common Interview Confusion)

| Aspect | Context Window | Application Memory |
| :--- | :--- | :--- |
| **What it is** | Tokens currently inside the model's prompt | Information stored & retrieved across sessions |
| **Persistence** | Temporary (only for the current request) | Persistent (Database, Redis, Vector Store) |
| **Capacity** | Fixed by the model architecture | Scalable based on storage & retrieval design |

### Example (Hospital Chatbot)
- You say: *"My preferred doctor is Dr. Sharma."*
- While it remains in the current conversation, the LLM sees it via the **context window**.
- If the app saves `"preferred_doctor: Dr. Sharma"` in a database and injects it into next week's session, that is **application-level memory**.

> **Important:** A context window is **not** automatic persistent memory.

---

## 7. Why Tokens Matter in Production GenAI

Tokens directly control:
- **API Cost:** Billed per input & output token.
- **Latency:** More input tokens increase Time-to-First-Token (TTFT); more output tokens increase total generation time.
- **Accuracy ("Lost in the Middle"):** Stuffing irrelevant tokens into huge prompts can degrade retrieval attention and reasoning quality.
- **RAG & Prompt Engineering:** Sending only relevant retrieved chunks saves cost, latency, and improves accuracy.

---

## 8. Important Interview Questions (with Answers)

1. **What is a token?**
   A small unit of text (word, subword, punctuation, or symbol) that an LLM tokenizer maps to a numerical ID.
2. **Does one token always equal one word?**
   No. Common short words are often 1 token, while longer or rare words split into multiple subword tokens.
3. **What is a context window?**
   The maximum number of tokens (input + output) an LLM can process in a single request.
4. **What is the difference between input and output tokens?**
   Input tokens are sent to the model (prompt, system instructions, history, RAG context); output tokens are generated sequentially by the model. Output tokens typically cost more and take longer per token.
5. **What happens when the context window is exceeded?**
   The API returns a context-length error (or truncates context), which we handle via chunking, RAG, summarization, or sliding-window truncation.
6. **How can we reduce token usage?**
   Use concise prompts, retrieve only top-$k$ relevant RAG chunks, summarize older chat history, and cap `max_tokens`.
7. **What is the difference between context window and memory?**
   Context window is the model's temporary working buffer for a single call; memory is persistent storage (DB/vector store) managed by the application across sessions.
8. **Why is RAG useful for managing large documents?**
   Instead of sending 100 pages in every prompt, RAG retrieves only the relevant chunks, staying within the context window while lowering cost and latency.

---

## 9. Key Takeaway

**Tokens** are the currency of LLMs, and the **context window** is the working capacity for a single request—managing both via **RAG, chunking, and summarization** is essential for cost-effective, accurate GenAI apps.

---

## 10. Self-Check Quiz

1. **Does one token always equal one word?**
   - **Answer:** No, tokens can also be parts of words or punctuation
2. **What is a context window?**
   - **Answer:** The model's maximum available token context for a single request
3. **Which of these is an input token source?**
   - **Answer:** Retrieved RAG documents sent to the model
4. **How can an application handle a document collection that is too large for one context window?**
   - **Answer:** Use retrieval (RAG) to select only relevant chunks
