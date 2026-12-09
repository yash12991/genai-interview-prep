# Attention Mechanism

![Attention Mechanism & Scaled Dot-Product Attention](./attention-mechanism-diagram.svg)

> **Core Idea:** **Attention** lets a model dynamically focus on the most relevant parts of the input when processing each token—capturing long-range relationships in parallel.

---

## 1. What is Attention?

**Attention** is a mechanism that computes how much each token in a sequence should focus on every other token when building its contextual representation.

### Intuition Examples
- *"The animal didn't cross the road because **it** was tired."*
  - To understand **"it"**, attention assigns high weight to **"animal"**.
- *"The doctor treated the patient because **he** was experienced."*
  - When processing **"he"**, attention connects it to **"doctor"**.

---

## 2. Why Do We Need Attention?

In long sentences like *"The student who studied all night for the difficult examination passed it"*, **"student"** and **"passed"** are far apart.

**Main Benefits:**
- Captures semantic & syntactic relationships between tokens regardless of distance
- Solves the long-range dependency problem of RNNs
- Enables parallel processing of all tokens during training
- Produces interpretable attention weights showing which tokens influence each other

---

## 3. How Does Attention Work? (Illustrative Example)

Sentence: *"The cat sat on the mat."*

When processing **"sat"**, the model assigns learned attention weights to all tokens:

| Token | Illustrative Weight | Why |
| :--- | :--- | :--- |
| `The` | `5%` | Minor article |
| `cat` | **`40%`** | Subject performing the action |
| `sat` | `20%` | Self-context |
| `on` | `10%` | Preposition |
| `the` | `5%` | Minor article |
| `mat` | **`20%`** | Location of the action |

The new contextual representation of `"sat"` is a **weighted combination** of all tokens' information—dominated by `"cat"` and `"mat"`.

---

## 4. Query (Q), Key (K), and Value (V)

Attention operates using three learned vector projections for each token:

| Component | Meaning | Search Engine Analogy |
| :--- | :--- | :--- |
| **Query (Q)** | What information am I looking for? | Your search query |
| **Key (K)** | What information do I contain (for matching)? | Webpage keywords / index |
| **Value (V)** | What actual information can I provide? | Webpage content returned |

### Step-by-Step Flow
1. Project input token representations into **Q**, **K**, and **V** vectors.
2. Compute similarity scores between **Q** and **K** via dot product ($QK^T$).
3. Scale the scores by $\frac{1}{\sqrt{d_k}}$.
4. Apply **Softmax** to convert scores into normalized attention weights (summing to 1).
5. Multiply weights by **V** and sum to produce the contextual output representation.

---

## 5. Scaled Dot-Product Attention Formula

$$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$$

Where:
- $Q$ = Query matrix
- $K$ = Key matrix ($K^T$ = transpose of $K$)
- $V$ = Value matrix
- $d_k$ = Dimension of the Key vectors

### Why Divide by $\sqrt{d_k}$? (Frequent Interview Question)
When $d_k$ is large, the dot products $QK^T$ can grow very large in magnitude. Passing large numbers into **Softmax** pushes it into regions with extremely small gradients (vanishing gradients), slowing or destabilizing training. Dividing by $\sqrt{d_k}$ keeps variance around 1 and stabilizes gradients.

---

## 6. Three Types of Attention

| Type | Meaning | Where Used |
| :--- | :--- | :--- |
| **Self-Attention** | Tokens attend to other tokens in the **same** sequence | Transformer Encoder & Decoder |
| **Cross-Attention** | Queries from one sequence attend to Keys/Values from **another** sequence | Encoder–Decoder (e.g., translation) |
| **Masked Attention** | Prevents a token from attending to **future** tokens (sets future scores to $-\infty$ before Softmax) | Decoder-only LLMs (GPT, Llama) |

---

## 7. Important Interview Questions (with Answers)

1. **What is attention in Transformers?**
   A mechanism that dynamically weights the relevance of all tokens in a sequence when computing the contextual representation of each token.
2. **Why do we need attention?**
   It models long-range dependencies directly and allows parallel computation across the entire sequence (unlike sequential RNNs).
3. **What are Query, Key, and Value?**
   Q is what a token is looking for, K is what a token advertises for matching, and V is the actual content aggregated if matched.
4. **Explain scaled dot-product attention.**
   It computes similarity via $QK^T$, scales by $\sqrt{d_k}$, normalizes with Softmax to get attention weights, and takes a weighted sum of $V$.
5. **Why is Softmax used in attention?**
   It normalizes raw similarity scores into positive weights between 0 and 1 that sum to 1, forming a probability-like weighting over Values.
6. **Why do we divide by $\sqrt{d_k}$?**
   To prevent large dot products in high dimensions from saturating Softmax and causing vanishing gradients.
7. **What is the difference between self-attention and cross-attention?**
   In self-attention, Q, K, and V come from the same sequence; in cross-attention, Q comes from the decoder while K and V come from the encoder.
8. **What is masked attention?**
   Causal masking that blocks tokens from attending to future positions so autoregressive models cannot cheat during training.
9. **How does attention help capture long-range dependencies?**
   Every token has a direct $O(1)$ path to every other token regardless of distance in the sentence.
10. **What is the role of attention weights?**
    They determine how much each token's Value vector contributes to the output representation of the current token.

---

## 8. Key Takeaway

**Scaled Dot-Product Attention** uses **Q, K, and V** vectors—$\text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$—to let every token dynamically pull context from the most relevant tokens in the sequence.

---

## 9. Self-Check Quiz

1. **What does Query (Q) represent?**
   - **Answer:** Information a token is looking for
2. **What does Softmax do in attention?**
   - **Answer:** Converts similarity scores into normalized attention weights summing to 1
3. **Why do we divide by $\sqrt{d_k}$?**
   - **Answer:** To stabilize attention scores and prevent vanishing gradients in Softmax
4. **Which attention prevents looking at future tokens?**
   - **Answer:** Masked Attention
