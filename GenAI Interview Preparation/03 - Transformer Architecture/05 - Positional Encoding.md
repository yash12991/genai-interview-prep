# Positional Encoding

![Positional Encoding: Giving Transformers a Sense of Order](./positional-encoding-diagram.svg)

> **Core Idea:** Because Transformer self-attention processes all tokens in parallel rather than sequentially like RNNs, it has no built-in sense of word order. **Positional Encoding** injects token position information so the model can distinguish *"The dog bites the man"* from *"The man bites the dog."*

---

## 1. Why Do We Need Positional Encoding?

Consider:
- *"The dog bites the man."*
- *"The man bites the dog."*

Both sentences have the exact same words, yet opposite meanings due to **word order**.
- **RNNs** process tokens sequentially (`t=0, t=1, ...`), so order is implicit.
- **Transformers** process all tokens simultaneously via self-attention, which is permutation-invariant unless position information is explicitly provided.

---

## 2. How Positional Encoding Works

In the original Transformer, a positional encoding vector (same dimension $d$ as the token embedding) is **added** to each token embedding:

$$\text{Input Representation} = \text{Token Embedding} + \text{Positional Encoding}$$

- **Token Embedding:** Encodes *what* the token means.
- **Positional Encoding:** Encodes *where* the token appears in the sequence (`pos = 0, 1, 2, ...`).

> **Interview Tip:** Positional encoding itself does not "understand grammar"—it supplies numerical position signals that attention and feed-forward layers learn to use.

---

## 3. Types of Positional Information

### A. Sinusoidal Positional Encoding (Original Transformer)
Uses fixed (non-learned) sine and cosine functions at different frequencies across dimensions:

$$\text{PE}(pos, 2i) = \sin\left(\frac{pos}{10000^{2i/d}}\right)$$

$$\text{PE}(pos, 2i+1) = \cos\left(\frac{pos}{10000^{2i/d}}\right)$$

Where:
- $pos$ = Token position in the sequence
- $i$ = Dimension index
- $d$ = Embedding dimension

**Why sine and cosine?**
- Every position receives a unique, bounded ($[-1, 1]$) pattern across frequencies.
- Relative offsets can be represented as linear transformations (rotations), helping the model attend by relative distance.
- No extra trainable parameters.

### B. Learned Absolute Positional Embeddings
- Assigns a **trainable embedding vector** to each position index ($0, 1, \dots, N_{\max}$).
- Learned during training just like token embeddings.
- *Example:* **BERT**, **GPT-2**.

### C. Relative Positional Encoding
- Encodes the **relative distance** between pairs of tokens (e.g., 1 token apart, 3 tokens before) rather than fixed absolute indices.
- *Example:* **T5** (adds relative position bias directly to attention scores).

### D. Rotary Positional Embedding (RoPE)
- Widely used in modern decoder-only LLMs (**Llama**, **Mistral**, **Gemma**, etc.).
- Instead of adding a vector to the input embedding, **RoPE rotates the Query ($Q$) and Key ($K$) vectors** by an angle proportional to their position.
- **Key benefit:** The dot product $Q_m \cdot K_n$ naturally depends on the relative distance $(m - n)$ and generalizes well to longer contexts.

---

## 4. Comparison of Positional Methods

| Method | Main Idea | Trainable? | Example Models |
| :--- | :--- | :--- | :--- |
| **Sinusoidal** | Fixed sin/cos wave patterns | No | Original Transformer |
| **Learned Absolute** | Embedding vector per position | Yes | BERT, GPT-2 |
| **Relative Bias** | Distance bias between token pairs | Yes | T5 |
| **RoPE (Rotary)** | Rotates $Q$ and $K$ vectors by position | No (fixed rotation) | Llama, Mistral, Modern LLMs |

---

## 5. Complete Transformer Flow (Module 3 Recap)

```text
Input Text
   ↓
Tokenization (Text → Token IDs)
   ↓
Token Embeddings (IDs → Vectors)
   ↓
Positional Information (Token Order)
   ↓
Stacked Transformer Layers (Multi-Head Attention + FFN + Residuals + LayerNorm)
   ↓
Output (Context-aware representations / Logits → Next-Token Prediction)
```

---

## 6. Important Interview Questions (with Answers)

1. **Why do Transformers need positional encoding?**
   Because self-attention processes all tokens in parallel and is otherwise order-agnostic; without positional info, word order cannot be distinguished.
2. **What is positional encoding?**
   A method of injecting token-position information into the Transformer so it knows where each token sits in the sequence.
3. **How is positional encoding combined with token embeddings?**
   In the original Transformer, it is added element-wise to the token embedding vector ($\text{Embedding} + \text{PE}$).
4. **What is sinusoidal positional encoding?**
   A fixed encoding using sine (even dimensions) and cosine (odd dimensions) waves of varying frequencies for each position.
5. **Why are sine and cosine used?**
   They give unique, bounded representations for every position and allow relative distances to be expressed linearly.
6. **What is the difference between absolute and relative positional encoding?**
   Absolute encodes exact index ($0, 1, 2, \dots$); relative encodes the distance between two tokens ($m - n$).
7. **What is RoPE?**
   Rotary Positional Embedding—rotates Query and Key vectors according to token position so attention scores naturally reflect relative token distances.
8. **Which positional encoding is used in the original Transformer?**
   Fixed sinusoidal positional encoding.
9. **What happens if positional information is not provided?**
   The model treats the input like a bag of tokens and cannot distinguish sequences with reordered words.
10. **What is the difference between token embeddings and positional embeddings?**
    Token embeddings represent *semantic meaning* of a token; positional embeddings represent *where* the token appears in the sequence.

---

## 7. Key Takeaway

**Positional Encoding** gives parallel Transformer attention a sense of **token order**—evolving from **sinusoidal** and **learned absolute** encodings to **RoPE** in modern LLMs like Llama.

---

## 8. Self-Check Quiz (Module 3 Final Quiz)

1. **Why do Transformers need positional information?**
   - **Answer:** To understand token order
2. **What does the original Transformer use?**
   - **Answer:** Sinusoidal positional encoding
3. **What does RoPE do?**
   - **Answer:** Rotates Query and Key vectors based on position
4. **What is added to token embeddings in the original Transformer?**
   - **Answer:** Positional encoding
