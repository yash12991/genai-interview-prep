# REST, GraphQL and WebSockets

![REST, GraphQL, WebSockets & SSE: API Protocols](./api-protocols-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Choose **REST** for standard cacheable resource APIs, **GraphQL** when diverse clients need exact nested shapes, **gRPC** for fast internal microservices, **SSE** for server-to-client streaming (like LLM tokens), and **WebSockets** for bidirectional real-time apps.

---

## Part 1: Theory & Architecture

### 1. REST Semantics & Idempotency
- **Idempotent methods:** Calling `GET`, `PUT`, or `DELETE` multiple times produces the same server state. `POST` is *not* idempotent by default (use an `Idempotency-Key` header for payments).
- **401 vs 403:** `401 Unauthorized` = unauthenticated (missing/invalid token); `403 Forbidden` = authenticated, but lacks permission.

### 2. GraphQL & The N+1 Problem
- Fetching 20 posts and each post's author naively runs `1 + 20 = 21` SQL queries.
- **Solution:** Use **DataLoader** to batch and deduplicate per-request ID lookups into a single `WHERE id IN (...)` query.

### 3. WebSockets vs Server-Sent Events (SSE)

| Feature | WebSockets (`ws://`) | SSE (`text/event-stream`) |
| --- | --- | --- |
| **Direction** | Full-duplex (client ↔ server) | Server → Client only |
| **Protocol** | Upgrades HTTP to WS frame protocol | Standard HTTP |
| **Auto-Reconnect** | Manual implementation | Built into browser `EventSource` |
| **Best For** | Chat, multiplayer, live cursors | LLM streaming, stock tickers, notifications |

---

## Part 2: Practical Coding & Implementation

### SSE Streaming Endpoint + Cursor Pagination Query (Express + TypeScript)

```typescript
import express from "express";
const app = express();

// 1. Server-Sent Events (SSE) Streaming Endpoint
app.get("/api/stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let count = 0;
  const interval = setInterval(() => {
    count += 1;
    res.write(`data: ${JSON.stringify({ chunk: `Token ${count}` })}\n\n`);
    if (count === 5) {
      clearInterval(interval);
      res.write("event: done\ndata: {}\n\n");
      res.end();
    }
  }, 300);

  req.on("close", () => clearInterval(interval));
});

// 2. Cursor-Based Pagination Handler (avoids slow OFFSET on large tables)
app.get("/api/posts", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const cursor = req.query.cursor ? Number(req.query.cursor) : null;

  // SQL equivalent:
  // SELECT * FROM posts WHERE ($1::int IS NULL OR id < $1) ORDER BY id DESC LIMIT $2 + 1
  res.json({ limit, cursor, nextCursor: null, items: [] });
});
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why is Cursor Pagination preferred over `LIMIT/OFFSET` for infinite feeds?**
> `OFFSET 100000` forces the DB to scan and discard 100,000 rows, and new inserts shift page boundaries causing duplicates. Cursor pagination (`WHERE id < last_id LIMIT 20`) uses the index directly in $O(\log N)$.

**Q2. When should you pick SSE over WebSockets?**
> When updates only flow from server to client (e.g., AI token streaming, live order status). SSE works over standard HTTP/2, handles proxies cleanly, and auto-reconnects.

<details>
<summary>Quick Quiz 1: Which HTTP status code means "Authenticated, but not allowed to access this resource"?</summary>
<code>403 Forbidden</code> (whereas <code>401</code> means unauthenticated).
</details>

<details>
<summary>Quick Quiz 2: How do you solve the N+1 query problem in GraphQL resolvers?</summary>
Batch and cache per-request lookups using <code>DataLoader</code>.
</details>
