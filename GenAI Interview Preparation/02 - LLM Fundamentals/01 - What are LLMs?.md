# What are LLMs?

![How an LLM Generates Text & LLM vs Chatbot](./what-are-llms-diagram.svg)

---

## 1. Definition

**LLM** stands for **Large Language Model**.

An LLM is a deep learning model (typically built on the **Transformer** architecture) trained on massive amounts of text and code so it can learn statistical, syntactic, and semantic patterns of language and generate human-like responses.

### What an LLM Can Do
- Answer questions and explain concepts
- Summarize long documents
- Translate between languages
- Generate, debug, and explain code
- Extract structured information (e.g., JSON from unstructured text)
- Continue or complete text

> **Important:** An LLM does **not** store a database of pre-written answers. It learns compressed patterns and relationships in its parameters during training and generates responses dynamically token by token.

---

## 2. Why is it called "Large"?

"Large" generally refers to three dimensions of scale:

1. **Large Training Data:** Trained on trillions of tokens from books, articles, websites, and codebases.
2. **Large Number of Parameters:** Contains billions (or even hundreds of billions / trillions) of learned numerical weights and biases.
3. **Large Computational Requirements:** Pretraining requires clusters of GPUs/TPUs running for weeks or months; serving large models at low latency also requires significant GPU memory (VRAM) and compute.

*Note:* There is no single universal parameter-count threshold that defines an LLM (modern models range from compact 1B–8B parameter models to 70B–400B+ frontier models).

---

## 3. Core Working Principle: Autoregressive Next-Token Prediction

Most modern LLMs (like GPT, Claude, Gemini, Llama) are **autoregressive**: they generate text **one token at a time** by predicting the probability distribution of the next token given all preceding tokens.

**Example:**
- Input context: `The sun rises in the`
- Model outputs probabilities across its entire vocabulary (e.g., `east: 0.92`, `west: 0.03`, `morning: 0.02`, ...).
- A decoding strategy selects `east`, appends it to the context (`The sun rises in the east`), and feeds the updated sequence back to predict the next token.

---

## 4. End-to-End Response Generation Flow

1. **User Prompt:** User sends text (e.g., `"Explain what an API is"`).
2. **Tokenization:** A tokenizer splits text into subword units and maps them to integer **token IDs**.
3. **Forward Pass (Transformer):** The model converts token IDs into vectors (embeddings) and processes them through Transformer layers using its learned parameters.
4. **Logits & Softmax:** The model outputs raw scores (logits) over the vocabulary and converts them into probabilities.
5. **Token Selection (Decoding):** A token is chosen (via greedy decoding or sampling parameters like `temperature` / `top_p`).
6. **Autoregressive Loop:** The chosen token is appended to the input and steps 3–5 repeat until an `<EOS>` (End of Sequence) stop token or `max_tokens` limit is reached.
7. **Detokenization:** Token IDs are decoded back into human-readable text.

**Flow:** `Prompt` → `Tokenization` → `LLM (Transformer)` → `Next-Token Prediction` → `Repeat until <EOS>` → `Final Response`

---

## 5. LLM vs Chatbot — Are They the Same?

**No.** This is one of the most common GenAI interview questions.

| Aspect | LLM (Model) | Chatbot (Application) |
| :--- | :--- | :--- |
| **What it is** | Underlying AI model | End-user AI product / application |
| **Core job** | Processes tokens & predicts next tokens | Provides a conversational user experience |
| **Access** | Accessed via APIs or self-hosted weights | Combines one or more models with product features |
| **Examples** | GPT-4o, Gemini 2.5, Claude, Llama 3 | ChatGPT, Gemini web app, Claude.ai |

A production chatbot wraps an LLM with:
- **System instructions** (persona, rules, formatting)
- **Conversation history / memory**
- **External tools & APIs** (web search, code execution, calculators)
- **RAG** (Retrieval-Augmented Generation for private or live data)
- **Guardrails & safety filters**
- **User interface**

> **Interview Point:** An **LLM** is the engine (the model); a **chatbot** is the car (the full application built around the engine).

---

## 6. Popular LLM Families

| Family | Creator | Typical Access Model |
| :--- | :--- | :--- |
| **GPT** | OpenAI | Proprietary API |
| **Gemini** | Google | Proprietary API |
| **Claude** | Anthropic | Proprietary API |
| **Llama** | Meta | Open-weight (can be self-hosted or served via cloud APIs) |

---

## 7. Key Limitations of LLMs

1. **Hallucinations:** Can generate fluent, confident-sounding, yet factually incorrect information because they optimize for plausible next tokens rather than verified truth.
2. **Knowledge Cutoff:** Static knowledge is limited to training data unless connected to external search or RAG.
3. **Context Window Limit:** Can only attend to a finite number of tokens at once; long inputs can lose details or hit token limits.
4. **Bias:** Can reflect social, cultural, or factual biases present in training corpora.
5. **Prompt Sensitivity & Non-Determinism:** Small changes in prompt wording or sampling settings can change output quality and structure.

---

## 8. Interview Questions (In-Depth)

**Q1. What is an LLM?**
An LLM (Large Language Model) is a neural network—typically a Transformer—trained on massive text and code corpora to learn language patterns. It generates responses autoregressively by predicting the next token conditioned on previous context.

**Q2. How does an LLM generate text?**
The prompt is tokenized into token IDs, passed through Transformer layers to compute a probability distribution over the vocabulary for the next token, a token is selected, appended to the context, and the loop repeats until a stop token (`<EOS>`) or token limit is reached.

**Q3. Does an LLM understand language like humans?**
Not in the human sense of conscious comprehension or grounded lived experience. It learns high-dimensional statistical and semantic representations from training data, which allow it to model context, reasoning patterns, and relationships effectively.

**Q4. What is the difference between an LLM and a chatbot?**
An LLM is the underlying language model that predicts tokens. A chatbot is an application built around an LLM that adds system prompts, conversation memory, tools, RAG, safety guardrails, and a user interface.

**Q5. Why doesn't an LLM always give the exact same answer to the same prompt?**
Because during decoding, models often sample from the next-token probability distribution (controlled by hyperparameters like `temperature` and `top_p`) rather than always picking the single highest-probability token (`temperature = 0`).

---

## 9. Key Takeaway

An **LLM** is a large Transformer-based model that generates text by **predicting the next token** using billions of learned parameters—while products like **ChatGPT** are full applications built on top of LLMs.

---

## 10. Self-Check Quiz

1. **What is the primary mechanism used by an autoregressive LLM to generate text?**
   - **Answer:** Predicting the next token based on the context so far
2. **What is a parameter in an LLM?**
   - **Answer:** A learned numerical value (weight or bias) inside the model
3. **Is ChatGPT itself an LLM?**
   - **Answer:** No, it is a chatbot application that uses underlying LLM models along with memory, tools, safety layers, and a UI
