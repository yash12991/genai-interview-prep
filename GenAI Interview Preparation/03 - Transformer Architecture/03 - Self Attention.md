# Self-Attention

![Self-Attention: Linear Projections, Numerical Walkthrough & Causal Masking](./self-attention-diagram.svg)

> **Core Idea:** **Self-Attention** is the mechanism where every token in a sequence attends to other tokens in the **same** sequence to build a **context-aware representation**.

---

## 1. What is Self-Attention?

**Self-Attention** allows each token in an input sequence to gather relevant contextual information from all other tokens in that same sequence.

### Example
> *"The doctor treated the patient because **he** was experienced."*

When processing **"he"**, Self-Attention assigns high weight to **"doctor"** based on the input context, so the resulting representation of `"he"` encodes that it refers to `"doctor"`.

*(It does not memorize fixed grammar rules—attention weights are computed dynamically from the input embeddings and learned projection matrices.)*

---

## 2. How Q, K, and V Are Created

Each input token representation matrix $X$ (embeddings + positional info) is projected using three **learnable weight matrices**:

$$Q = X W_Q$$
$$K = X W_K$$
$$V = X W_V$$

Where:
- $X$ = Input embedding matrix
- $W_Q, W_K, W_V$ = Learnable Query, Key, and Value projection matrices
- $Q, K, V$ = Resulting Query, Key, and Value matrices

> **Important Interview Point:** Q, K, and V are **not** the raw word embeddings themselves—they are **learned linear projections** of the input representations.

---

## 3. Scaled Dot-Product Attention

$$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$$

1. Compute similarity scores via $QK^T$.
2. Scale scores by $\frac{1}{\sqrt{d_k}}$ to keep gradients stable.
3. Apply **Softmax** to get normalized attention weights.
4. Multiply weights by $V$ to produce context-aware output vectors.

---

## 4. Step-by-Step Numerical Example

Sentence: **`"I love AI"`** (3 tokens). Let's compute the output for **`"love"`** *(omitting $\sqrt{d_k}$ scaling for simplicity)*:

Suppose:
- $Q_{\text{love}} = [1, 0]$
- Keys: $K_{\text{I}} = [1, 0]$, $K_{\text{love}} = [0, 1]$, $K_{\text{AI}} = [1, 1]$
- Values: $V_{\text{I}} = [1, 0]$, $V_{\text{love}} = [0, 2]$, $V_{\text{AI}} = [2, 2]$

### Step 1: Similarity Scores ($Q_{\text{love}} \cdot K^T$)
- $Q_{\text{love}} \cdot K_{\text{I}} = 1(1) + 0(0) = 1$
- $Q_{\text{love}} \cdot K_{\text{love}} = 1(0) + 0(1) = 0$
- $Q_{\text{love}} \cdot K_{\text{AI}} = 1(1) + 0(1) = 1$
- Raw scores: **`[1, 0, 1]`**

### Step 2: Apply Softmax
$$\text{Softmax}([1, 0, 1]) \approx [0.422,\ 0.155,\ 0.422]$$
- `"love"` pays **42.2%** attention to `"I"`, **15.5%** to `"love"`, and **42.2%** to `"AI"`.

### Step 3: Weighted Sum with Value Vectors
$$\text{Output}_{\text{love}} = 0.422[1, 0] + 0.155[0, 2] + 0.422[2, 2] \approx [1.266,\ 1.154]$$

`[1.266, 1.154]` is the new **context-aware representation** of `"love"`. This runs in parallel for every token in the sequence.

---

## 5. Self-Attention vs Cross-Attention

| Feature | Self-Attention | Cross-Attention |
| :--- | :--- | :--- |
| **Source of Q, K, V** | All from the **same** sequence | **Q** from one sequence; **K, V** from another |
| **Purpose** | Models internal relationships within one sequence | Connects two sequences (e.g., Decoder → Encoder) |
| **Where Used** | Encoders (BERT) & Decoders (GPT) | Encoder–Decoder models (Original Transformer, T5) |

---

## 6. Bidirectional vs Causal (Masked) Self-Attention

| Variant | What Tokens Can Be Attended To | Examples |
| :--- | :--- | :--- |
| **Bidirectional Self-Attention** | Tokens **before and after** the current token | **BERT** (Encoder-only) |
| **Causal (Masked) Self-Attention** | Only **itself and previous tokens** (future tokens set to $-\infty$ before Softmax → 0 weight) | **GPT, Llama, Claude** (Decoder-only) |

> **Why Causal Masking?** During autoregressive training and generation, a model predicting the next token must not peek at future tokens that haven't been generated yet.

---

## 7. Important Interview Questions (with Answers)

1. **What is Self-Attention?**
   A mechanism where every token in a sequence attends to other tokens in the same sequence to produce a context-aware representation.
2. **Why is it called Self-Attention?**
   Because Query, Key, and Value are all derived from the **same** input sequence.
3. **How are Q, K, and V generated?**
   By multiplying the input embedding matrix $X$ by three learnable weight matrices: $W_Q, W_K, W_V$.
4. **Explain the Self-Attention calculation.**
   Compute $QK^T$, scale by $\sqrt{d_k}$, apply Softmax to get weights, and multiply by $V$ to form weighted output vectors.
5. **What is the purpose of Softmax?**
   It converts raw dot-product similarity scores into positive weights summing to 1.
6. **What is the difference between Self-Attention and Cross-Attention?**
   Self-Attention gets Q, K, V from the same sequence; Cross-Attention gets Q from the decoder and K, V from the encoder.
7. **What is causal masking?**
   Setting future token attention scores to $-\infty$ before Softmax so their attention weight becomes 0.
8. **What is the difference between bidirectional and causal attention?**
   Bidirectional sees full left-and-right context (BERT); causal sees only past-and-current tokens (GPT).
9. **Why does GPT use causal Self-Attention?**
   To preserve autoregressive next-token prediction without leaking future tokens during training.
10. **What are context-aware representations?**
    Token vectors enriched with information from surrounding relevant tokens in the sequence.

---

## 8. Key Takeaway

**Self-Attention** projects the same input sequence into **Q, K, and V** to compute dynamic, context-aware token representations—using **bidirectional** attention for understanding (BERT) and **causal masking** for autoregressive generation (GPT).

---

## 9. Self-Check Quiz

1. **Where do Q, K, and V come from in Self-Attention?**
   - **Answer:** The same input sequence (via learned projections $W_Q, W_K, W_V$)
2. **What happens after calculating $Q \times K^T$?**
   - **Answer:** Scale by $\sqrt{d_k}$ and apply Softmax
3. **Which model uses bidirectional self-attention?**
   - **Answer:** BERT
4. **Why does GPT use causal masking?**
   - **Answer:** To prevent tokens from seeing future tokens
