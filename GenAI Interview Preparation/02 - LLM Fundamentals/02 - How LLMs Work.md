# How LLMs Work Internally

![How LLMs Work Internally — 7-Stage Pipeline](./how-llms-work-diagram.svg)

> **Overview:** When you send a prompt to an LLM, it converts text into token IDs, maps them into semantic vectors with positional order, refines them through stacked Transformer layers, produces raw next-token scores (**logits**), and generates text one token at a time (**autoregressive generation**).

---

## 1. Complete Internal Pipeline

1. **Input Prompt** → Raw user text (e.g., `"Explain how a hospital appointment system works"`)
2. **Tokenization** → Text is split into tokens and mapped to integer **Token IDs**
3. **Embedding Layer** → Token IDs are mapped to dense numerical **vectors**
4. **Positional Information** → Adds token-order information
5. **Transformer Layers (1…N)** → Self-Attention + Feed-Forward Networks + Residuals + LayerNorm
6. **Output Layer (Logits & Softmax)** → Computes scores (logits) and probabilities over the vocabulary
7. **Next-Token Selection & Autoregressive Loop** → Selects a token, appends it to context, and repeats until `<EOS>` (stop token)

---

## 2. Step 1 — Tokenization

Neural networks cannot process raw strings directly—they operate on numbers. A **tokenizer** breaks text into smaller units called **tokens** (words, subwords, or characters) and assigns each token a unique integer ID from its vocabulary.

```text
Input:     "I love artificial intelligence"
Tokens:    ["I", " love", " artificial", " intelligence"]
Token IDs: [40, 892, 15432, 20118]   (illustrative IDs)
```

---

## 3. Step 2 — Embedding Layer

Token IDs are just arbitrary index numbers—ID `1052` is not "larger" or "more meaningful" than ID `40`.
The **embedding layer** maps each token ID into a dense, continuous vector of numbers (e.g., 768 to 12,288+ dimensions depending on the model).

```text
Token:     "Doctor"
Token ID:  1052
Embedding: [0.21, 0.87, -0.32, 0.65, ...]
```

During training, tokens with related meanings or usage patterns develop similar vector representations in this embedding space.

> **Interview Point:** **Tokenization** converts text into token IDs; **embeddings** convert token IDs into semantic vectors.

---

## 4. Step 3 — Positional Information

Consider these two sentences:
- *"Dog bites man."*
- *"Man bites dog."*

They contain the exact same words, yet their meanings are completely opposite because **word order** changed.
Because Transformer self-attention processes all tokens in parallel rather than sequentially like an RNN, the model must explicitly inject **positional information** so it knows token order.

Common positional methods:
- **Sinusoidal Positional Encoding** (fixed sine/cosine waves — original Transformer)
- **Learned Positional Embeddings** (learned position vectors — e.g., GPT-2)
- **Rotary Position Embeddings (RoPE)** (rotates query/key vectors by position — widely used in modern LLMs like Llama, Gemini/Gemma, Mistral)

---

## 5. Step 4 — Transformer Layers

The **Transformer** is the core engine of modern LLMs. An LLM stacks many identical Transformer blocks (e.g., 32, 80, or 128+ layers).

Each Transformer layer typically contains:
1. **Self-Attention:** Allows every token to attend to and gather context from other relevant tokens in the sequence (e.g., resolving what `"it"` refers to).
2. **Feed-Forward Network (FFN / MLP):** Processes each token's representation independently to extract higher-level features and stored knowledge.
3. **Residual Connections & Layer Normalization:** Stabilize training and allow gradients and information to flow cleanly across dozens of layers.

```text
Input Vectors (Embeddings + Position)
   ↓
Transformer Layer 1  (Self-Attention + FFN + Norm)
   ↓
Transformer Layer 2  (Self-Attention + FFN + Norm)
   ↓
  ...
   ↓
Transformer Layer N  (Self-Attention + FFN + Norm)
```

---

## 6. Step 5 — Output Layer, Logits & Softmax

After the final Transformer layer, the representation of the last token is projected onto the model's full vocabulary (e.g., 50,000–128,000+ tokens) to produce raw, unnormalized scores called **logits**.

| Candidate Token | Illustrative Logit | Probability (after Softmax) |
| :--- | :--- | :--- |
| `Doctor` | `4.8` | ~71% |
| `Hospital` | `3.2` | ~18% |
| `Patient` | `2.1` | ~6% |
| `Football` | `-1.5` | ~0.1% |

- **Softmax** converts logits into a valid probability distribution (all values between 0 and 1, summing to 1).
- A **decoding strategy** (greedy, top-$k$, top-$p$, temperature) selects the next token.

---

## 7. Step 6 — Autoregressive Generation

LLMs generate text **one token at a time**, feeding each newly generated token back into the context to predict the next one. This is called **autoregressive generation**.

```text
Input:  "AI is"
Step 1: "AI is transforming"
Step 2: "AI is transforming healthcare"
Step 3: "AI is transforming healthcare through"
Step 4: "AI is transforming healthcare through automation."
```

The loop stops when the model emits a special End-of-Sequence (`<EOS>`) token or hits the `max_tokens` limit. Finally, the token IDs are decoded back into readable text.

---

## 8. Training vs Inference (Quick Recap)

| Aspect | Training | Inference |
| :--- | :--- | :--- |
| **Goal** | Learn patterns from massive datasets | Generate predictions / responses |
| **Parameters (Weights)** | Updated via backpropagation & optimizer | Fixed (frozen) |
| **Computation** | Forward pass + Loss + Backpropagation | Forward pass only |
| **Input** | Training corpus | User prompt + generated tokens |

---

## 9. Important Interview Questions (with Answers)

1. **Explain the internal working of an LLM.**
   The prompt is tokenized into IDs, mapped to embeddings with positional encoding, passed through stacked Transformer layers (self-attention + FFN), projected to vocabulary logits, converted to probabilities via softmax, and sampled autoregressively token by token until completion.
2. **What is tokenization?**
   Splitting text into subword/word units (tokens) and mapping each to a unique integer ID.
3. **What is an embedding?**
   A dense numerical vector representation of a token ID that captures semantic and contextual meaning.
4. **Why do Transformers need positional information?**
   Because self-attention processes tokens in parallel and is otherwise permutation-invariant—without positional info, *"Dog bites man"* and *"Man bites dog"* would look identical.
5. **What is a Transformer?**
   A neural network architecture built around self-attention and feed-forward layers that models long-range dependencies in parallel.
6. **What are logits?**
   Raw, unnormalized prediction scores output by the final linear layer for every token in the vocabulary before softmax is applied.
7. **What is autoregressive generation?**
   Generating text sequentially one token at a time, where each newly predicted token is appended to the input context to predict the next token.
8. **What is the difference between training and inference?**
   Training updates model weights using loss and backpropagation on training data; inference keeps weights fixed and runs forward passes on new prompts.

---

## 10. Key Takeaway

An LLM converts text into **token IDs**, maps them into **semantic vectors with positional order**, refines them through **Transformer layers**, and generates responses via **autoregressive next-token prediction**.

---

## 11. Self-Check Quiz

1. **Why does an LLM need tokenization?**
   - **Answer:** To convert text into numerical token IDs
2. **What does the embedding layer do?**
   - **Answer:** Converts token IDs into dense numerical vectors
3. **What are logits?**
   - **Answer:** Raw scores for possible next tokens before softmax
4. **What does autoregressive generation mean?**
   - **Answer:** Predicting the next token using the available context so far, one token at a time
