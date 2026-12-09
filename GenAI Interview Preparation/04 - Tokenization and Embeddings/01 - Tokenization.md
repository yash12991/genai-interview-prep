# Tokenization

![Tokenization: From Raw Text to Subword Token IDs](./tokenization-diagram.svg)

> **Core Idea:** **Tokenization** breaks raw text into smaller units called **tokens** and maps them to integer **Token IDs**—bridging human text and numerical neural networks.

---

## 1. What is Tokenization?

**Tokenization** is the process of splitting text into smaller units (**tokens**) and converting each token into a numerical **Token ID** using a fixed vocabulary.

```text
Input Text: "I love artificial intelligence"
Tokens:     ["I", " love", " artificial", " intelligence"]
Token IDs:  [40, 912, 7351, 2842]   (illustrative)
```

A token can be:
- A complete word (`"hello"`)
- Part of a word / subword (`"un"` + `"believ"` + `"able"`)
- A space-prefixed word (`" world"`)
- Punctuation (`"!"`), numbers, or symbols

> **Important:** One token does **not** necessarily equal one word or one character.

---

## 2. Why Not Tokenize Every Word?

Word-level vocabularies fail at scale because:
- The vocabulary would explode to millions of words across languages, typos, and code.
- New, rare, or compound words become `<UNK>` (unknown) tokens.
- Different forms (`run`, `running`, `runner`) require separate vocabulary entries.
- The embedding matrix and final softmax layer become huge and memory-expensive.

---

## 3. Types of Tokenization

| Approach | How It Splits | Example (`"unhappiness"`) | Pros & Cons |
| :--- | :--- | :--- | :--- |
| **Word-Level** | Whole words | `["unhappiness"]` | Short sequences, but huge vocab & fails on rare/OOV words |
| **Character-Level** | Individual characters | `["u","n","h","a",...]` | Tiny vocab, no unknown words, but very long sequences |
| **Subword-Level** | Frequent word pieces | `["un", "happi", "ness"]` | **Best balance:** manageable vocab + handles rare words cleanly |

Modern LLMs overwhelmingly use **subword tokenization**.

---

## 4. Popular Subword Tokenization Algorithms

### A. Byte Pair Encoding (BPE)
1. Start with individual characters or bytes.
2. Count all adjacent token pairs in the training corpus.
3. Merge the most frequent adjacent pair into a new single token.
4. Repeat until the target vocabulary size is reached (e.g., 50k–100k+).
- *Example:* `l o w` → `lo w` → `low`
- **Used in:** GPT-family tokenizers (byte-level BPE).

### B. WordPiece
- Builds a subword vocabulary by merging pairs that maximize the **likelihood** of the training corpus (a learned scoring objective) rather than pure raw frequency.
- Marks continuation subwords with `##`: `"playing"` → `["play", "##ing"]`.
- **Used in:** **BERT**.

### C. Unigram Language Model
- Starts with a **large** candidate vocabulary and iteratively **prunes** (removes) tokens that least affect the overall corpus probability.
- Can evaluate multiple valid subword segmentations probabilistically.
- **Used in:** **SentencePiece Unigram** (e.g., **T5**).

---

## 5. Tokenization vs Embedding (Crucial Distinction)

| Aspect | Tokenization | Embedding |
| :--- | :--- | :--- |
| **Input → Output** | Raw Text → Integer **Token IDs** | Token IDs → Dense **Numerical Vectors** |
| **Learnable?** | Fixed rules/vocabulary (built before LLM training) | Learned weights inside the neural network |
| **Captures Meaning?** | No (IDs are arbitrary indices) | Yes (vectors encode semantic similarity) |

**Pipeline:** `Input Text` → `Tokenizer` → `Tokens` → `Token IDs` → `Embedding Layer` → `Transformer`

---

## 6. Special Tokens

Special tokens mark structural boundaries and control signals:

| Special Token | Purpose |
| :--- | :--- |
| `BOS` | Beginning of sequence |
| `EOS` | End of sequence (signals model to stop generating) |
| `PAD` | Padding shorter sequences in a batch |
| `UNK` | Unknown token (for out-of-vocabulary inputs) |
| `SEP` | Separator between two sequences (e.g., BERT Q&A) |

Modern chat models also use role/control tokens (e.g., `<|system|>`, `<|user|>`, `<|assistant|>`, tool-call delimiters). Exact spellings vary by model.

---

## 7. Why Tokenization Matters in Production GenAI

- **Context Window:** Measured in tokens, not words.
- **API Cost:** Billed per input and output token.
- **Latency & Compute:** More tokens mean slower attention computation ($O(n^2)$ in standard attention) and higher generation time.
- **RAG:** Retrieved document chunks consume input tokens, so clean chunking and concise prompts save budget.

---

## 8. Important Interview Questions (with Answers)

1. **What is tokenization?**
   Splitting text into smaller units (tokens) and mapping them to numerical Token IDs from a vocabulary.
2. **What is a token?**
   A unit of text—word, subword, punctuation, number, or symbol—recognized by a tokenizer.
3. **Is one token equal to one word?**
   No. Common words may be 1 token, while long or rare words split into multiple subword tokens.
4. **Why do LLMs use subword tokenization?**
   It balances vocabulary size and sequence length while handling rare, compound, and unseen words without `<UNK>` failures.
5. **What is Byte Pair Encoding (BPE)?**
   A bottom-up algorithm that starts from characters/bytes and iteratively merges the most frequent adjacent pairs until reaching the desired vocabulary size.
6. **What is WordPiece?**
   A subword algorithm (used in BERT) that merges subwords based on likelihood scoring and marks continuations with `##`.
7. **What is Unigram tokenization?**
   A top-down probabilistic algorithm (used in SentencePiece/T5) that starts with a large vocabulary and prunes tokens to optimize corpus probability.
8. **What is the difference between tokenization and embedding?**
   Tokenization converts text into discrete integer IDs; embedding maps those IDs into continuous semantic vectors.
9. **What are special tokens?**
   Control tokens like `BOS`, `EOS`, `PAD`, `UNK`, and chat role markers that structure sequences and guide generation.
10. **How does tokenization affect context window and API cost?**
    Since context limits and API billing are both measured in tokens, inefficient tokenization or verbose text consumes more budget and risks context-limit errors.

---

## 9. Key Takeaway

**Tokenization** converts raw text into discrete **Token IDs** (usually via subword algorithms like **BPE**, **WordPiece**, or **Unigram**), directly governing **context window usage, API cost, and latency**.

---

## 10. Self-Check Quiz

1. **What is tokenization?**
   - **Answer:** Converting text into tokens and numerical token IDs
2. **Which algorithm repeatedly merges frequent adjacent pairs?**
   - **Answer:** Byte Pair Encoding (BPE)
3. **Which tokenizer approach is associated with BERT's original tokenizer?**
   - **Answer:** WordPiece
4. **What is the difference between tokenization and embedding?**
   - **Answer:** Tokenization produces discrete integer IDs; embedding produces continuous numerical vectors
