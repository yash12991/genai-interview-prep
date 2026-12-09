# Multi-Head Attention

![Multi-Head Attention Architecture & Dimension Flow](./multi-head-attention-diagram.svg)

> **Core Idea:** Instead of running a single attention operation, **Multi-Head Attention** runs $h$ attention operations **in parallel**—each with its own learned Query, Key, and Value projections—allowing the model to capture multiple types of relationships simultaneously.

---

## 1. What is Multi-Head Attention?

**Multi-Head Attention** splits the model's representation space into multiple parallel "heads." Each head independently computes scaled dot-product attention on the **same input sequence** using its own learned projection matrices.

### Illustrative Example
> *"The boy picked up the book because he wanted to read it."*

Different attention heads can specialize in different linguistic patterns at the same time:
- **Head 1:** `"he"` → `"boy"` *(pronoun resolution)*
- **Head 2:** `"read"` → `"book"` *(action–object relationship)*
- **Head 3:** `"picked"` → `"boy"` *(subject–verb relationship)*

*(Note: These are illustrative examples of how heads can specialize; in practice, heads may also learn overlapping or complementary patterns.)*

---

## 2. Why Do We Need Multiple Heads?

A single attention head has only one set of $W_Q, W_K, W_V$ projections, which averages all relationship types into one attention distribution. Multiple heads solve this by:
1. **Capturing Diverse Relationships:** Syntax, coreference, positional proximity, and semantic links simultaneously.
2. **Learning Different Representation Subspaces:** Each head projects into a smaller, specialized subspace ($d_k = d_{\text{model}} / h$).
3. **Parallel Computation:** All $h$ heads execute in parallel on GPUs.
4. **Richer Contextual Representations:** Combining multiple perspectives produces stronger token embeddings.

---

## 3. How Multi-Head Attention Works (Step-by-Step)

1. Start with the input representation matrix $X$ (dimension $d_{\text{model}}$).
2. For each head $i \in \{1, \dots, h\}$, project $X$ using head-specific learned matrices:
   $$Q_i = X W_Q^i, \quad K_i = X W_K^i, \quad V_i = X W_V^i$$
3. Each head computes **Scaled Dot-Product Attention** independently:
   $$\text{head}_i = \text{Attention}(Q_i, K_i, V_i) = \text{softmax}\left(\frac{Q_i K_i^T}{\sqrt{d_k}}\right)V_i$$
4. **Concatenate** the outputs of all $h$ heads along the feature dimension.
5. Apply a final learned **Output Linear Projection** ($W_O$):
   $$\text{MultiHead}(Q, K, V) = \text{Concat}(\text{head}_1, \dots, \text{head}_h) W_O$$

Where:
- $h$ = Number of attention heads
- $W_O$ = Final output projection matrix that learns how to combine information across all heads

---

## 4. Numerical Dimension Example

Suppose a standard Transformer layer has:
- **Model dimension ($d_{\text{model}}$):** `512`
- **Number of heads ($h$):** `8`

Each head operates in a smaller subspace of dimension:
$$d_k = d_v = \frac{d_{\text{model}}}{h} = \frac{512}{8} = 64$$

- Each of the 8 heads outputs a `64`-dimensional vector per token.
- **Concatenation:** `8 × 64 = 512` dimensions.
- **Final Linear Projection ($W_O$):** `512 × 512` → outputs a `512`-dimensional vector per token.

> **Important:** Splitting $d_{\text{model}}$ across $h$ heads keeps the total parameter count and compute roughly comparable to a single full-dimension head, while giving the model $h$ distinct attention patterns!

---

## 5. Single-Head vs Multi-Head Attention

| Feature | Single-Head Attention | Multi-Head Attention |
| :--- | :--- | :--- |
| **Attention Operations** | One | Multiple ($h$) in parallel |
| **Q, K, V Projections** | One shared set | Separate $W_Q^i, W_K^i, W_V^i$ per head |
| **Representation Subspaces** | Single subspace | Multiple specialized subspaces |
| **Pattern Diversity** | Limited | High (syntactic + semantic + positional) |

---

## 6. Important Interview Clarifications

- **Do all heads process different sentences?**
  No. All heads process the **exact same input sequence**, just through different learned projections.
- **Do all heads always learn completely different things?**
  Not necessarily. Heads can learn overlapping or redundant patterns—multi-head attention gives the *capacity* to specialize, not a strict guarantee.
- **Why concatenate and multiply by $W_O$?**
  Concatenation stacks the independent head outputs; $W_O$ mixes and projects those combined features back into the model's residual stream.

---

## 7. Important Interview Questions (with Answers)

1. **What is Multi-Head Attention?**
   Running multiple scaled dot-product attention operations in parallel, each with its own learned Q, K, V projections, then concatenating and projecting their outputs.
2. **Why do Transformers use multiple attention heads?**
   To attend to information from different representation subspaces simultaneously (e.g., pronouns, syntax, and semantics).
3. **How does Multi-Head Attention work?**
   Input $X$ is projected into $h$ sets of $(Q_i, K_i, V_i)$, each computes attention in parallel, outputs are concatenated, and $W_O$ projects them to the final output.
4. **What is the role of concatenation?**
   It combines all individual head outputs along the feature dimension into one unified vector per token.
5. **What is the role of the output projection $W_O$?**
   It learns how to fuse and weight information across all attention heads into the final representation.
6. **What is the difference between single-head and multi-head attention?**
   Single-head uses one Q/K/V projection set; multi-head uses $h$ parallel projection sets in smaller subspaces to capture diverse relationships.
7. **If $d_{\text{model}} = 512$ and $h = 8$, what is each head's dimension?**
   $512 / 8 = 64$.
8. **Do all attention heads learn different relationships?**
   Often yes, though some heads can learn overlapping or redundant patterns.
9. **Do all heads process the same input?**
   Yes—every head receives the same input representation $X$.
10. **What happens after concatenating the head outputs?**
    The concatenated vector is multiplied by the learned output projection matrix $W_O$.

---

## 8. Key Takeaway

**Multi-Head Attention** runs $h$ parallel attention heads over the same input—each with its own $(Q_i, K_i, V_i)$ subspace—and fuses them via **Concat + $W_O$** to build rich, multi-faceted token representations.

---

## 9. Self-Check Quiz

1. **Why does a Transformer use multiple attention heads?**
   - **Answer:** To learn different relationships in parallel across multiple subspaces
2. **If model dimension is 512 and there are 8 equal-sized heads, what is each head's dimension?**
   - **Answer:** 64
3. **What happens after all attention head outputs are calculated?**
   - **Answer:** They are concatenated and passed through the final linear projection ($W_O$)
4. **Do all heads necessarily learn completely different patterns?**
   - **Answer:** No, they may learn overlapping patterns
