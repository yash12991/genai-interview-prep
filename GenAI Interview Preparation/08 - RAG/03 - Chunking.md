# Chunking (Deep Dive)

![RAG Chunking: Overlap, Splitting Strategies & Parent–Child](./chunking-diagram.svg)

> **Core Idea:** **Chunking** splits large documents into smaller, focused pieces during **offline indexing** so embeddings stay sharp, retrieval is precise, and only relevant context enters the LLM's context window.

---

## 1. Why Chunking Matters

Embedding an entire 100-page hospital PDF into one vector blurs all topics together. Good chunking provides:
1. **Better retrieval precision:** Matches specific sections (e.g., *Cancellation Policy*) directly.
2. **Cleaner embeddings:** Focused vectors represent one idea clearly.
3. **Context-window efficiency:** Avoids stuffing irrelevant pages into the prompt.
4. **Lower noise & latency:** Fewer irrelevant tokens sent to the LLM.

---

## 2. Key Parameters: Size, Overlap & Separators

- **`chunk_size`:** Target maximum size of each chunk (measured in characters or tokens, e.g., `500` tokens).
- **`chunk_overlap`:** Tokens/characters shared between consecutive chunks (e.g., `50` tokens). Prevents critical facts from being cut in half across a boundary. *(Too much overlap creates redundant chunks and duplicate retrieval.)*
- **`separators`:** Preferred split boundaries—typically `["\n\n", "\n", " ", ""]` (paragraph → line → word → character).

---

## 3. Five Chunking Strategies

| Strategy | How It Splits | Pros | Cons | Best For |
| :--- | :--- | :--- | :--- | :--- |
| **Fixed-Size** | Equal token/char blocks | Fast, simple, predictable | Can cut mid-sentence | Simple uniform text |
| **Recursive Character** | Tries `\n\n`, then `\n`, then `" "`, then `""` | Preserves paragraphs & natural breaks | Doesn't detect topic shifts | **General-purpose RAG** |
| **Sentence-Based** | Splits on sentence boundaries | Keeps grammar intact | Variable lengths; mixes topics | Short factual Q&A |
| **Semantic Chunking** | Embeds units & splits where similarity drops | Topic-coherent chunks | Slower, higher compute cost | Multi-topic documents |
| **Document-Structure** | Splits by headings, sections, Markdown/HTML tags | Preserves hierarchy & topic | Requires structured docs | Manuals, policies, docs |

---

## 4. Parent–Child Chunking (Advanced Pattern)

Small chunks retrieve **precisely**, while larger chunks give the LLM **enough surrounding context**. **Parent–Child Chunking** combines both:
1. Split documents into larger **Parent** sections (e.g., full *Cancellation Policy*).
2. Split each parent into smaller **Child** chunks (e.g., *24-hour deadline*, *Refund rules*) and **embed only the child chunks**.
3. At query time, match the closest **child chunk**, then fetch and pass its **parent section** to the LLM.

---

## 5. Choosing `chunk_size` (No Universal Rule!)

| Chunk Size | Trade-Off |
| :--- | :--- |
| **Small** (100–300 tokens) | High retrieval precision, but may miss surrounding context (great for FAQs) |
| **Medium** (300–700 tokens) | Good balance for general documents & technical docs |
| **Large** (500–1,000+ tokens) | Rich context, but risk of noisy/irrelevant text |

> **Interview Point:** Never claim *"500 tokens is always best."* Explain that you start with a baseline (e.g., 300–600 tokens with 10–15% overlap) and tune by measuring `Recall@k` and answer quality.

---

## 6. LangChain Implementation (`RecursiveCharacterTextSplitter`)

```bash
pip install langchain-text-splitters
```

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

text = """
Cardiology treats heart-related diseases.
The hospital provides cardiology consultations.

Dermatology treats skin-related diseases.
The hospital provides dermatology consultations.
"""

splitter = RecursiveCharacterTextSplitter(
    chunk_size=100,
    chunk_overlap=20,
    separators=["\n\n", "\n", " ", ""]
)

chunks = splitter.split_text(text)
for i, chunk in enumerate(chunks, 1):
    print(f"Chunk {i}:\n{chunk}\n")
```

- **`split_text()`:** Splits raw strings into a list of strings.
- **`split_documents()`:** Splits LangChain `Document` objects while **preserving metadata** on every chunk.

---

## 7. Common Chunking Mistakes

1. **Chunks too small or too large** (lost context vs noisy retrieval)
2. **Zero overlap** (facts cut in half) or **excessive overlap** (duplicate results)
3. **Dropping headings or breaking tables** (numbers separated from column headers)
4. **Dropping metadata** (losing `source`, `page`, `department`)
5. **Never evaluating** retrieval quality (`Recall@k`) after changing chunk settings

---

## 8. Important Interview Questions (with Answers)

1. **What is chunking in RAG?**
   Splitting large documents into smaller, meaningful units during offline indexing to improve embedding focus and retrieval precision.
2. **What is `chunk_overlap` and why is it needed?**
   Shared text between consecutive chunks that prevents important context from being lost at split boundaries.
3. **How does `RecursiveCharacterTextSplitter` work?**
   It tries splitting on larger structural separators first (`\n\n` → `\n` → `" "` → `""`) and recursively falls back to smaller ones only if a piece still exceeds `chunk_size`.
4. **What is the difference between fixed-size and semantic chunking?**
   Fixed-size splits purely by character/token count; semantic chunking uses embeddings to detect topic shifts and split at meaning boundaries.
5. **What is parent–child chunking?**
   Embedding small child chunks for sharp similarity matching while storing links to larger parent chunks to supply full context to the LLM.
6. **How do you choose the right chunk size?**
   Run experiments across candidate sizes and overlaps and evaluate retrieval (`Recall@k`) and end-to-end answer relevance on real queries.

---

## 9. Key Takeaway

**Chunking** happens during **offline indexing** and balances **retrieval precision** against **context completeness**—with **Recursive splitting** as the general default and **Parent–Child chunking** when you need both sharp matching and rich context.

---

## 10. Self-Check Quiz

1. **What is the main purpose of `chunk_overlap`?**
   - **Answer:** Preserve context across chunk boundaries
2. **Which strategy tries paragraph breaks, then newlines, then spaces?**
   - **Answer:** Recursive character splitting
3. **Which chunking method uses embeddings to identify topic changes?**
   - **Answer:** Semantic chunking
4. **In parent–child chunking, which chunks are commonly embedded for precise retrieval?**
   - **Answer:** Child chunks
5. **How should you choose a production chunk size?**
   - **Answer:** Experiment and evaluate retrieval quality (`Recall@k` / answer relevance)
