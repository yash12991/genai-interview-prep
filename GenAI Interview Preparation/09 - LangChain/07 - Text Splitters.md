# Text Splitters

![LangChain Text Splitters: Recursive Splitting, Overlap & Metadata](./text-splitters-diagram.svg)

> **Core Idea:** **Text Splitters** divide loaded `Document` objects into smaller, focused **chunks** during offline indexing—preserving boundary context with **`chunk_overlap`** and propagating **`metadata`** (`source`, `page`) to every chunk.

---

## 1. Key Parameters: `chunk_size` & `chunk_overlap`

- **`chunk_size`:** Target maximum size of each chunk.
  - *Too small:* Fragmented context.
  - *Too large:* Mixes unrelated topics and wastes tokens.
- **`chunk_overlap`:** Repeated content shared between adjacent chunks to preserve boundary context. *(Excessive overlap creates duplicates and inflates storage.)*

> **Interview Trap:** In LangChain's `RecursiveCharacterTextSplitter`, `chunk_size` counts **characters by default**, not LLM tokens (unless a tokenizer-based length function is configured).

---

## 2. `RecursiveCharacterTextSplitter` (Default Workhorse)

Tries larger structural separators first before falling back to smaller ones:
`["\n\n", "\n", " ", ""]` *(Paragraph → Newline → Space → Character)*

```bash
pip install langchain-text-splitters
```

```python
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

# 1. Load PDF pages
documents = PyPDFLoader("hospital_policy.pdf").load()

# 2. Split while preserving metadata
splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,
    chunk_overlap=100
)
chunks = splitter.split_documents(documents)

print("Total chunks:", len(chunks))
print(chunks[0].page_content)
print(chunks[0].metadata)  # Retains source & page!
```

- **`split_text(text)`:** Splits a raw string into `list[str]`.
- **`split_documents(docs)`:** Splits `Document` objects and copies `metadata` onto each resulting chunk.

---

## 3. Six Chunking Strategies

| Strategy | How It Splits | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **Fixed-Size** | Equal character/token blocks | Fast, simple | Can cut mid-sentence |
| **Recursive Character** | `\n\n` → `\n` → `" "` → `""` | Preserves natural paragraphs | Doesn't detect topic meaning |
| **Sentence-Based** | Sentence boundaries | Keeps grammar intact | Variable length; mixes topics |
| **Semantic Chunking** | Splits where adjacent sentence embeddings drop in similarity | Topic-coherent | Slower; embedding cost |
| **Document-Structure** | Headings, sections, Markdown/HTML | Preserves logical hierarchy | Needs structured docs |
| **Parent–Child** | Embeds small child chunks; returns larger parent section | Sharp search + full context | Extra parent-store mapping |

---

## 4. Choosing Chunk Size & Re-Indexing

- **Illustrative starting ranges:** FAQs (`100–300` tokens), General docs (`300–700` tokens), Technical/Policy docs (`400–1000` tokens).
- **Best practice:** Tune experimentally by measuring retrieval `Recall@k` and answer relevance on a real evaluation set.
- **Re-indexing:** Whenever you significantly change chunking strategy, chunk size, or embedding model, you must **re-index** your vector database.

---

## 5. Important Interview Questions (with Answers)

1. **What is chunking in RAG?**
   Splitting large documents into smaller, focused chunks so embeddings stay sharp and retrieval returns only relevant context.
2. **What is `chunk_overlap`?**
   Shared text between consecutive chunks so facts spanning a split boundary are not lost.
3. **What is `RecursiveCharacterTextSplitter`?**
   A LangChain splitter that recursively tries larger separators (`\n\n`, `\n`, `" "`) before falling back to characters.
4. **Does `RecursiveCharacterTextSplitter` understand semantic meaning?**
   No—it uses character length and separator rules, not embeddings.
5. **What is the default unit of `chunk_size` in `RecursiveCharacterTextSplitter`?**
   Characters (not tokens).
6. **What is parent–child chunking?**
   Embedding small child chunks for high-precision retrieval while returning their larger parent section to give the LLM full context.
7. **When should you re-index a vector database?**
   When source documents, chunking strategy/size, or the embedding model changes.

---

## 6. Key Takeaway

**`RecursiveCharacterTextSplitter`** with `split_documents()` is the standard starting point for LangChain RAG—preserving natural boundaries and source metadata while letting you tune `chunk_size` and `chunk_overlap` via retrieval evaluation.

---

## 7. Self-Check Quiz

1. **What is the purpose of chunking?**
   - **Answer:** Divide large documents into smaller retrievable pieces
2. **What does `chunk_overlap` do?**
   - **Answer:** Repeats boundary content between adjacent chunks to preserve context
3. **What does `RecursiveCharacterTextSplitter` try first by default?**
   - **Answer:** Paragraph separators (`\n\n`)
4. **Does `RecursiveCharacterTextSplitter` understand topic meaning?**
   - **Answer:** No—it uses separators and character length rules
5. **What does semantic chunking use?**
   - **Answer:** Embeddings and semantic similarity drops
6. **What is parent–child chunking?**
   - **Answer:** Retrieve a small child chunk and return a larger parent section
7. **What is the default unit of `chunk_size` in `RecursiveCharacterTextSplitter`?**
   - **Answer:** Characters
8. **What is a risk of excessive overlap?**
   - **Answer:** Duplicate information, higher storage cost, and redundant retrieval
