# Document Loaders

![LangChain Document Loaders: Sources, Document Object & Loading Modes](./document-loaders-diagram.svg)

> **Core Idea:** **Document Loaders** read external data (PDF, DOCX, TXT, CSV, websites, directories) into standardized LangChain **`Document(page_content, metadata)`** objects. They handle **extraction only**—chunking, embedding, and vector storage happen in later stages.

---

## 1. The LangChain `Document` Object

Every loader outputs `Document` objects with two core fields:
- **`page_content`:** Extracted text string.
- **`metadata`:** Dictionary of source attributes (`source`, `page`, `department`, `tenant_id`, etc.) for citations, filtering, and traceability.

```python
from langchain_core.documents import Document

doc = Document(
    page_content="Cardiology consultation timings are 9 AM to 5 PM.",
    metadata={"source": "hospital_policy.pdf", "page": 2, "department": "Cardiology"}
)
```

> **Security Note:** Storing access tags in `metadata` does **not** enforce security on its own—your backend must enforce user authorization at retrieval time.

---

## 2. Common Document Loaders

```bash
pip install langchain-community pypdf docx2txt beautifulsoup4
```

| Loader | Source | Typical Output | Key Caveat |
| :--- | :--- | :--- | :--- |
| **`PyPDFLoader`** | Text-based PDFs | 1 `Document` per page | Scanned image PDFs require **OCR** |
| **`TextLoader`** | `.txt` files | 1 `Document` per file | Specify `encoding="utf-8"` |
| **`Docx2txtLoader`** | `.docx` Word files | Extracted text `Document` | May flatten complex tables/images |
| **`CSVLoader`** | `.csv` tabular files | 1 `Document` per row | Use live DB queries for fast-changing data |
| **`WebBaseLoader`** | Static web pages (BS4) | Extracted HTML text | Misses JS-rendered SPAs; strip nav/ads |
| **`DirectoryLoader`** | Folders of files | Loads matching `glob` | Handle per-file errors & use `lazy_load()` for scale |

### Quick Python Examples

```python
from langchain_community.document_loaders import (
    PyPDFLoader, TextLoader, Docx2txtLoader, CSVLoader, WebBaseLoader, DirectoryLoader
)

# 1. PDF (1 Document per page)
pdf_docs = PyPDFLoader("hospital_policy.pdf").load()

# 2. TXT
txt_docs = TextLoader("hospital_faq.txt", encoding="utf-8").load()

# 3. DOCX
docx_docs = Docx2txtLoader("hospital_policy.docx").load()

# 4. CSV (1 Document per row)
csv_docs = CSVLoader(file_path="doctors.csv").load()

# 5. Website
web_docs = WebBaseLoader("https://example.com").load()

# 6. Directory of PDFs (recursive)
dir_docs = DirectoryLoader(
    "hospital_documents/",
    glob="**/*.pdf",
    loader_cls=PyPDFLoader
).load()
```

---

## 3. `load()` vs `lazy_load()` vs `aload()`

| Method | Behavior | When to Use |
| :--- | :--- | :--- |
| **`load()`** | Loads all documents into a list in memory | Small/medium datasets |
| **`lazy_load()`** | Yields `Document` objects one by one (generator) | Large datasets (prevents OOM) |
| **`await aload()`** | Asynchronous loading | Async pipelines (when loader supports async) |

```python
for doc in loader.lazy_load():
    process(doc)
```

---

## 4. Position in the RAG Pipeline

`Sources (PDF/DOCX/Web/CSV)` → **`Document Loader`** → `Clean / OCR` → `Text Splitter` → `Embedding Model` → `Vector Store` → `Retriever`

---

## 5. Production Pitfalls

1. Assuming every PDF is text-based (forgetting **OCR** for scans).
2. Dropping `source` and `page` metadata (breaking citations).
3. Loading huge directories with `.load()` instead of `.lazy_load()`.
4. Re-indexing unchanged files without deduplication/incremental updates.
5. Indexing live transactional data (like appointment availability) instead of querying the live DB.

---

## 6. Important Interview Questions (with Answers)

1. **What is a Document Loader in LangChain?**
   A component that reads external data sources and converts them into standardized `Document(page_content, metadata)` objects.
2. **What are `page_content` and `metadata`?**
   `page_content` holds the extracted text; `metadata` holds source attributes (`source`, `page`, `department`) used for filtering, citations, and traceability.
3. **Which loader is used for PDFs and what is its limitation?**
   `PyPDFLoader` (returns 1 `Document` per page). It cannot extract text from scanned image PDFs without OCR.
4. **What is `DirectoryLoader`?**
   A loader that recursively reads multiple files matching a `glob` pattern (e.g., `**/*.pdf`) using a specified `loader_cls`.
5. **What is the difference between `load()` and `lazy_load()`?**
   `load()` returns all documents in memory at once; `lazy_load()` yields documents incrementally as a generator.
6. **Do Document Loaders perform chunking or embedding?**
   No—they only load and extract content. Chunking (`TextSplitter`) and embedding happen afterward.

---

## 7. Key Takeaway

**Document Loaders** standardize diverse data sources into **`Document(page_content, metadata)`** objects—use **`lazy_load()`** for large collections, **OCR** for scanned PDFs, and **metadata** for citations and filtering.

---

## 8. Self-Check Quiz

1. **What is the main purpose of a Document Loader?**
   - **Answer:** Load external data into standardized `Document` objects
2. **Which two fields are central to a LangChain `Document`?**
   - **Answer:** `page_content` and `metadata`
3. **Which loader is commonly used for PDF files?**
   - **Answer:** `PyPDFLoader`
4. **What does `CSVLoader` typically create?**
   - **Answer:** One `Document` per CSV row
5. **What is `DirectoryLoader` used for?**
   - **Answer:** Loading multiple files from a directory using a `glob` pattern
6. **What is the difference between `load()` and `lazy_load()`?**
   - **Answer:** `load()` returns all documents at once; `lazy_load()` yields them incrementally
7. **Can a basic PDF text loader reliably extract text from scanned PDFs?**
   - **Answer:** No—OCR is required for scanned image PDFs
8. **What happens after document loading in a typical RAG ingestion pipeline?**
   - **Answer:** Cleaning, chunking (Text Splitting), embedding, and vector storage
