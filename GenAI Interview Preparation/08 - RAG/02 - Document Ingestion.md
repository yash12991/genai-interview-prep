# Document Ingestion (Deep Dive)

![Document Ingestion Pipeline: Extraction, Cleaning & Metadata](./document-ingestion-diagram.svg)

> **Core Idea:** **Document Ingestion** collects raw data from diverse sources (PDF, DOCX, HTML, CSV, DBs), extracts and cleans readable text, attaches rich **metadata**, handles deduplication/versioning, and prepares clean documents for **chunking** and **embedding**.

---

## 1. Six-Stage Document Ingestion Pipeline

`Data Sources` → `Loading` → `Parsing & Extraction (+ OCR)` → `Cleaning & Normalization` → `Metadata & Deduplication` → `Clean Documents (Ready for Chunking)`

| Term | Meaning | Example |
| :--- | :--- | :--- |
| **Loading** | Accessing a file or data source | Opening a PDF stream |
| **Parsing** | Interpreting document structure | Detecting headings, columns, and tables |
| **Extraction** | Pulling out usable text/data | Extracting paragraph text |
| **Cleaning** | Removing unwanted artifacts | Stripping repeated page headers/footers |
| **Normalization** | Making formatting consistent | Standardizing whitespace & encoding |

---

## 2. Processing Different Document Types

### A. PDFs (Text-Based vs Scanned)
- **Text-Based PDF:** Extract text directly with a PDF parser.
- **Scanned PDF:** Contains page images—requires **OCR (Optical Character Recognition)** to convert image text into machine-readable text.
- **Common PDF Challenges:** Multi-column reading order scrambling, broken table structure, repeated headers/footers, and OCR typos. Always preserve **page numbers** for citations.

### B. DOCX
Preserve structural hierarchy (headings, lists, and table row/column relationships) rather than flattening everything into raw text.

### C. HTML / Websites
Strip navigation menus, ads, scripts, and footers while preserving main content, headings, and the canonical **source URL**.

### D. CSV / Databases
Use **schema-aware extraction** so column names stay attached to values (e.g., `Doctor: Dr. Sharma | Department: Cardiology | Fee: ₹800`). For rapidly changing operational data, querying the live database directly via tools is often better than indexing stale snapshots.

---

## 3. Metadata, Versioning & Incremental Ingestion

```python
metadata = {
    "source": "hospital_services.pdf",
    "page": 4,
    "department": "cardiology",
    "document_type": "services",
    "version": 2
}
```

- **Why Metadata Matters:** Source citations, metadata filtering, freshness tracking, debugging, and access-control tagging.
- **Deduplication & Incremental Updates:** Track **document IDs** and **content hashes** so unchanged files aren't re-embedded, updated files replace old chunks, and deleted files have their vectors removed.

---

## 4. Security During Ingestion

1. Validate file types, sizes, and scan uploads where needed.
2. Avoid indexing secrets or unnecessary sensitive PII.
3. Preserve access-control labels (e.g., `staff_only`, `tenant_id`).
4. **Enforce authorization at retrieval time** in backend code—metadata alone is not a security boundary!

---

## 5. Ingestion vs Chunking

| Document Ingestion | Chunking |
| :--- | :--- |
| Loads, extracts, and cleans source documents | Splits cleaned text into smaller retrievable pieces |
| Attaches document-level metadata | Controls chunk size & overlap; propagates metadata |
| **Happens first** | **Happens after ingestion** |

---

## 6. Important Interview Questions (with Answers)

1. **What is document ingestion in RAG?**
   Collecting raw documents from various sources, extracting and cleaning their text, enriching them with metadata, and preparing them for chunking and indexing.
2. **What is the difference between parsing and OCR?**
   Parsing interprets digital document structure (PDF/HTML/DOCX); OCR recognizes text from images (e.g., scanned PDFs).
3. **Why is metadata important in RAG?**
   It enables attribute filtering, accurate source citations, freshness/version tracking, debugging, and access control.
4. **What happens when a source document is updated?**
   An incremental ingestion pipeline detects the change (via doc ID/content hash), re-processes the new version, and updates or deletes the stale chunks/vectors.
5. **Why can't we directly upload raw PDFs into a vector database?**
   Vector databases index numerical embeddings of clean text chunks—raw binary PDFs must first be extracted, cleaned, chunked, and embedded.

---

## 7. Key Takeaway

**Document Ingestion** ensures your RAG pipeline receives **clean, structured, versioned, and access-controlled** text + metadata *before* chunking and embedding ever begin.

---

## 8. Self-Check Quiz

1. **What is OCR mainly used for?**
   - **Answer:** Extracting text from scanned images
2. **Which step comes immediately after document extraction in our pipeline?**
   - **Answer:** Cleaning and normalization
3. **What is metadata useful for?**
   - **Answer:** Filtering, source citations, freshness, and tracing
4. **What should happen when a source document is updated?**
   - **Answer:** Update or replace its indexed chunks and vectors
5. **What is the main difference between ingestion and chunking?**
   - **Answer:** Ingestion loads, extracts, and cleans documents; chunking splits them into retrievable pieces
