# Real-World Designs: URL Shortener and Chat

![System Design Case Studies: URL Shortener & Real-Time Chat](./system-design-cases-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Structure any system design interview in 4 steps: **1. Requirements & QPS Math → 2. High-Level Architecture & APIs → 3. Data Model & Deep-Dive Bottlenecks → 4. Tradeoffs & Reliability**.

---

## Part 1: Theory & Architecture

### 1. Case Study A: URL Shortener (TinyURL)
- **Traffic Profile:** Read-heavy (`100:1`). 100M writes/month ≈ 40 writes/sec → ~4,000 reads/sec.
- **Short Code Math:** Base62 (`0-9, a-z, A-Z`) with 7 characters gives $62^7 \approx 3.5\text{ trillion}$ unique URLs.
- **`301` vs `302` Redirect:**
  - `301 Moved Permanently`: Browser caches redirect (reduces server load, *but* breaks click analytics).
  - `302 Found`: Browser hits your server every time (enables accurate click tracking via Kafka).

### 2. Case Study B: Real-Time Chat (WhatsApp / Slack)
- **Connections:** Persistent **WebSockets** to stateful Chat Gateways; **Redis Pub/Sub** routes messages between Gateway 1 (Sender) and Gateway 2 (Recipient).
- **Offline Users:** If recipient has no active WebSocket, enqueue to **Push Notification Service (APNs/FCM)** and persist in DB.
- **Storage:** Wide-column store (Cassandra/DynamoDB) partitioned by `(channel_id, message_id)` using time-sortable IDs (Snowflake / ULID).

---

## Part 2: Practical Coding & Implementation

### Collision-Free Base62 Short Code Encoder (TypeScript)

```typescript
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function encodeBase62(id: number): string {
  if (id === 0) return ALPHABET[0];
  let num = id;
  let code = "";
  while (num > 0) {
    code = ALPHABET[num % 62] + code;
    num = Math.floor(num / 62);
  }
  return code;
}

export function decodeBase62(code: string): number {
  let id = 0;
  for (const ch of code) {
    id = id * 62 + ALPHABET.indexOf(ch);
  }
  return id;
}

// Example: Distributed sequence ID 10_000_001 -> "FXsk"
const shortCode = encodeBase62(10_000_001);
console.log(shortCode, decodeBase62(shortCode)); // "FXsk" 10000001
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why not just MD5-hash the long URL and take the first 7 characters for a URL shortener?**
> Truncated MD5 hashes can **collide** (two different URLs producing the same 7 chars), requiring a DB check-and-retry loop. Encoding a unique auto-increment / Snowflake ID with Base62 guarantees zero collisions.

**Q2. How do two users connected to *different* WebSocket servers chat with each other?**
> Chat Gateways register `user_id → gateway_id` in Redis and subscribe to **Redis Pub/Sub** (or Kafka). Gateway A publishes the message, and Gateway B delivers it over User B's open WebSocket.

<details>
<summary>Quick Quiz 1: Which HTTP redirect status code should you use if you want to count every click on a short URL?</summary>
<code>302 Found</code> (temporary redirect, so browsers don't bypass your server).
</details>

<details>
<summary>Quick Quiz 2: How many unique short URLs can 7 Base62 characters represent?</summary>
<code>62^7 ≈ 3.5 trillion</code>.
</details>
