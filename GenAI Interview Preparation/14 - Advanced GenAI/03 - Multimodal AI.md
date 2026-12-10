# Multimodal AI

![Multimodal AI: Vision-Language, Audio & Multimodal RAG](./multimodal-ai-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **Multimodal AI** models process and generate multiple data types—**text, images, audio, and video**—by encoding non-text inputs into embeddings/tokens inside a unified representation space.

---

## Part 1: Theory & Architecture

### 1. How Vision-Language Models (VLMs) Work
1. **Vision Encoder (ViT / SigLIP):** Splits an image into patches and extracts visual feature vectors.
2. **Projection Adapter (MLP / Cross-Attention):** Projects visual vectors into the **same dimension** as the LLM's text embeddings.
3. **Unified Transformer:** Concatenates visual tokens and text tokens so self-attention reasons over both together.

### 2. Key Multimodal Concepts
- **Contrastive Dual-Encoders (CLIP / SigLIP):** Train an image encoder and text encoder together so matching `(image, caption)` pairs have high cosine similarity—great for image search.
- **Native Multimodal Models (Gemini, GPT-4o):** Trained end-to-end across text, audio, image, and video tokens, avoiding cascaded `ASR → LLM → TTS` latency.
- **Multimodal RAG Strategies (PDFs with charts/tables):**
  - *Strategy A (Caption-then-Embed):* Use a VLM to summarize images/charts into text, then index in a standard text vector DB.
  - *Strategy B (Direct Visual Retrieval, e.g., ColPali / CLIP):* Embed page images directly, retrieve top-k pages, and pass the raw page images to a VLM to answer.

---

## Part 2: Practical Coding & Implementation

### Sending an Image + Prompt to a Multimodal LLM (OpenAI / Compatible SDK)

```python
import base64
from openai import OpenAI

client = OpenAI()

def encode_image_base64(path: str) -> str:
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")

def analyze_medical_form(image_path: str, question: str) -> str:
    b64 = encode_image_base64(image_path)
    response = client.responses.create(
        model="gpt-4.1-mini",
        input=[
            {
                "role": "user",
                "content": [
                    {"type": "input_text", "text": question},
                    {
                        "type": "input_image",
                        "image_url": f"data:image/jpeg;base64,{b64}",
                        "detail": "high",
                    },
                ],
            }
        ],
    )
    return response.output_text
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. How does a VLM combine image and text inputs?**
> A vision encoder (like ViT) converts image patches into embeddings, and a projection layer maps them into the LLM's token embedding space so the Transformer can attend across both modalities.

**Q2. What is the difference between a cascaded voice pipeline and native audio?**
> Cascaded (`Whisper ASR → LLM → TTS`) adds multi-step latency and loses tone/emotion. Native multimodal audio models process and generate audio tokens end-to-end with much lower latency.

**Q3. How would you build RAG over PDFs full of charts and diagrams?**
> Either extract and caption charts with a VLM during ingestion for text search, or use visual document retrieval (like ColPali) to retrieve page images and feed them directly to a VLM.

<details>
<summary>Quick Quiz 1: What does CLIP use to align images and text in the same vector space?</summary>
Contrastive learning (maximizing similarity of matching image-text pairs and minimizing non-matching pairs).
</details>

<details>
<summary>Quick Quiz 2: Why do high-resolution images increase API cost and latency?</summary>
They are split into more image patches, producing more visual tokens in the context window.
</details>
