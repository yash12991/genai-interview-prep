# Transformer Overview

![Transformer Architecture Overview](./transformer-overview-diagram.svg)

> **Core Idea:** Introduced in the 2017 paper *"Attention Is All You Need"*, the **Transformer** replaced sequential recurrence (RNNs) with **attention mechanisms**—enabling parallel processing and strong long-range context understanding.

---

## 1. Why Were Transformers Introduced?

Before Transformers, sequence models relied on **RNNs (Recurrent Neural Networks)**, **LSTMs**, and **GRUs**, which processed text one token at a time:

`I → love → machine → learning`

### Problems with RNNs
1. **Sequential Processing Bottleneck:** Each step depended on the previous hidden state, preventing parallelization across GPUs during training.
2. **Long-Range Dependency Loss:** Retaining information from much earlier in a long sentence or document was difficult (vanishing gradients / memory bottleneck).

### The Transformer Solution
Use **self-attention** so every token can directly attend to every other relevant token in parallel, regardless of distance—e.g., connecting *"doctor"* and *"hospital"* in *"The doctor who treated the patient works at the hospital."*

---

## 2. Original Transformer Architecture

The original 2017 Transformer is an **Encoder–Decoder** architecture (designed for sequence-to-sequence tasks like machine translation):

### A. Encoder (Understands Input)
Reads the entire input sequence in parallel and builds rich contextual representations. Each encoder layer contains:
1. **Multi-Head Self-Attention** — identifies relationships between all input tokens.
2. **Feed-Forward Neural Network (FFN)** — processes each token's representation.
3. **Residual Connections & Layer Normalization** — stabilize training and gradient flow.

### B. Decoder (Generates Output)
Generates the output sequence autoregressively using previously generated tokens and the encoder's representations. Each decoder layer contains:
1. **Masked Multi-Head Self-Attention** — attends only to past/current output tokens (prevents peeking at future tokens).
2. **Cross-Attention (Encoder–Decoder Attention)** — attends to the encoder's output representations.
3. **Feed-Forward Neural Network (FFN)** — refines representations.
4. **Residual Connections & Layer Normalization**.

---

## 3. Important Transformer Components

| Component | Purpose |
| :--- | :--- |
| **Self-Attention** | Relates tokens within the same sequence to capture context |
| **Multi-Head Attention** | Learns multiple relationship types in parallel |
| **Masked Attention** | Prevents decoder from seeing future tokens during training/generation |
| **Cross-Attention** | Connects decoder queries to encoder keys/values |
| **Feed-Forward Network** | Applies non-linear transformation to each token representation |
| **Positional Encoding** | Injects token order information (since attention has no recurrence) |
| **Residual Connection** | Helps information and gradients flow through deep layers |
| **Layer Normalization** | Stabilizes activations and speeds up training |

---

## 4. Three Transformer Variants

Not every Transformer uses both an encoder and a decoder:

| Architecture | Flow | Main Purpose | Examples | Common Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **Encoder-only** | `Input → Encoder → Output` | Understand input (bidirectional context) | **BERT**, RoBERTa | Classification, sentiment analysis, embeddings |
| **Decoder-only** | `Prompt → Decoder → Next Token` | Generate output autoregressively (causal masking) | **GPT**, **Llama**, **Claude** | Chatbots, text generation, code generation |
| **Encoder-decoder** | `Input → Encoder → Decoder → Output` | Transform input sequence into output sequence | **T5**, BART, Original Transformer | Translation, summarization, seq2seq |

> **Important Interview Point:** Modern generative LLMs like **GPT** and **Llama** are **decoder-only** Transformers, whereas the original 2017 Transformer was **encoder–decoder**, and **BERT** is **encoder-only**.

---

## 5. Simplified Flows

- **Original Transformer (Seq2Seq):** `Input → Encoder → Contextual Representations → Decoder → Output`
- **GPT-Style LLM:** `Prompt → Decoder-only Transformer → Next Token → Next Token → Response`

---

## 6. Important Interview Questions (with Answers)

1. **What is a Transformer?**
   A neural network architecture introduced in *"Attention Is All You Need"* (2017) that uses self-attention, positional encoding, and feed-forward layers to model sequence relationships in parallel without recurrence.
2. **Why were Transformers introduced?**
   To overcome RNN/LSTM sequential training bottlenecks and difficulty capturing long-range dependencies.
3. **What is the difference between an RNN and a Transformer?**
   RNNs process tokens sequentially one by one; Transformers process all tokens in parallel using self-attention and positional encodings.
4. **Explain Encoder vs Decoder.**
   The Encoder reads the input sequence to build bidirectional contextual representations; the Decoder generates the output sequence token by token using masked self-attention (and cross-attention if an encoder is present).
5. **What is the difference between encoder-only and decoder-only models?**
   Encoder-only models (BERT) see the full sequence bidirectionally for understanding/embeddings; decoder-only models (GPT, Llama) use causal masking to predict the next token autoregressively.
6. **Why do GPT-style models use a decoder-only architecture?**
   Because next-token generation only requires attending to previous tokens (causal masking), making decoder-only architectures simpler, scalable, and naturally suited for autoregressive generation.
7. **What is positional encoding?**
   A mechanism that adds token-order information to embeddings so the Transformer can distinguish word order (e.g., *"Dog bites man"* vs *"Man bites dog"*).
8. **What is the purpose of masked attention?**
   To prevent a token from attending to future tokens during autoregressive training and generation, preserving causality.

---

## 7. Key Takeaway

Transformers power modern LLMs by replacing sequential RNNs with **parallel self-attention** and **positional encoding**—with **decoder-only** architectures dominating generative AI.

---

## 8. Self-Check Quiz

1. **Which paper introduced the Transformer architecture?**
   - **Answer:** *Attention Is All You Need* (2017)
2. **Which architecture is generally used by GPT-style models?**
   - **Answer:** Decoder-only
3. **Why do Transformers need positional information?**
   - **Answer:** To understand token order (since self-attention processes tokens in parallel)
4. **What does cross-attention do in the original Transformer?**
   - **Answer:** Connects the decoder to the encoder's contextual representations
