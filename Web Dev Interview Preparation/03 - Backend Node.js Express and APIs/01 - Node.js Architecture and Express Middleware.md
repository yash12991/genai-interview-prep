# Node.js Architecture and Express Middleware

![Node.js Architecture & Express Middleware Pipeline](./nodejs-express-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Node.js achieves high concurrency on I/O-bound workloads using a **single-threaded Event Loop (V8)** backed by **libuv** async OS I/O and a worker thread pool. Express processes HTTP requests through an ordered **middleware chain** ending in a **4-argument error handler**.

---

## Part 1: Complete Theory & Architecture

### 1. Node.js Runtime Internals (V8 + libuv)
- **V8 Engine:** Compiles JavaScript to native machine code and runs it on **one main thread**.
- **libuv:** C library providing the **Event Loop** and cross-platform non-blocking I/O:
  - **Network Sockets (TCP/HTTP):** Handled asynchronously by the OS kernel (`epoll` on Linux, `kqueue` on macOS)—does *not* consume thread-pool threads!
  - **Thread Pool (default `UV_THREADPOOL_SIZE=4`):** Handles operations without universal async OS APIs: file system (`fs`), `dns.lookup()`, `crypto` (`pbkdf2`, `scrypt`), and `zlib`.
- **Node.js Event Loop Phases:**
  1. **Timers** (`setTimeout`, `setInterval`)
  2. **Pending Callbacks** (deferred OS/TCP errors)
  3. **Poll** (fetch new I/O events, execute I/O callbacks)
  4. **Check** (`setImmediate`)
  5. **Close Callbacks** (`socket.on('close')`)
  - Between phases, `process.nextTick()` (highest priority) and **Microtasks** (`Promise.then`) drain completely!

### 2. Why Blocking the Event Loop Kills Throughput
If one request runs `JSON.parse()` on a 50 MB payload, `fs.readFileSync()`, or a synchronous `while` loop for 500 ms, **all 10,000 other connected users freeze for 500 ms**.
- **CPU-heavy work:** Offload to `worker_threads` or a separate worker queue.
- **Multi-core scaling:** One Node process uses only 1 CPU core. Run 1 process per core using **PM2 / `node:cluster` / Kubernetes pods** behind a Load Balancer.

### 3. Streams & Backpressure
Reading a 2 GB CSV with `fs.readFile` buffers 2 GB in RAM and crashes the process. **Streams** (`fs.createReadStream`) process small chunks (e.g., 64 KB) at a time. Using `stream.pipeline(src, transform, dest)` automatically handles **backpressure** (pausing fast reads when slow writes fall behind) and cleans up streams on error.

### 4. Express Middleware Pipeline
Every Express middleware has `(req, res, next)`:
- Can read/mutate `req` and `res`, short-circuit (`res.status(401).json(...)`), or pass control (`next()`).
- **Order matters:** `helmet()` → `cors()` → `express.json({ limit: '1mb' })` → `rateLimiter` → `authMiddleware` → `routes` → `404 handler` → **Error Middleware `(err, req, res, next)`**.

---

## Part 2: Practical Coding & Implementation

### 1. Production Express App with Zod Validation, Error Handling & Graceful Shutdown (TypeScript)

```typescript
import express, { NextFunction, Request, Response } from "express";
import { z } from "zod";

class AppError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const app = express();
app.use(express.json({ limit: "1mb" }));

// 1. Async handler wrapper (needed in Express 4; built-in in Express 5)
const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next);

// 2. Reusable Zod validation middleware
function validateBody<T>(schema: z.ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return next(new AppError(400, parsed.error.issues.map((i) => i.message).join(", ")));
    }
    req.body = parsed.data;
    next();
  };
}

const BookingSchema = z.object({
  doctorId: z.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

app.post(
  "/api/bookings",
  validateBody(BookingSchema),
  asyncHandler(async (req, res) => {
    // Simulate async DB write
    res.status(201).json({ bookingId: "bk_901", ...req.body });
  })
);

// 3. Centralized 4-Argument Error Middleware (MUST be last)
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error("[ServerError]", err);
  res.status(status).json({ error: status >= 500 ? "Internal Server Error" : err.message });
});

// 4. Graceful Shutdown on SIGTERM / SIGINT
const server = app.listen(3000, () => console.log("API running on :3000"));
function shutdown() {
  server.close(() => {
    // Close PostgreSQL & Redis pools cleanly here
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
```

### 2. Streaming a Large File Safely with `pipeline` (Node.js)

```typescript
import fs from "node:fs";
import zlib from "node:zlib";
import { pipeline } from "node:stream/promises";
import { Request, Response } from "express";

export async function downloadGzippedReport(_req: Request, res: Response) {
  res.setHeader("Content-Type", "application/octet-stream");
  res.setHeader("Content-Encoding", "gzip");
  await pipeline(fs.createReadStream("./large-report.csv"), zlib.createGzip(), res);
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. What is the difference between `process.nextTick()` and `setImmediate()`?**
> `process.nextTick()` fires immediately after the current JS stack finishes—*before* the Event Loop moves to the next phase (and can starve I/O if called recursively). `setImmediate()` fires in the **Check** phase after the Poll (I/O) phase.

**Q2. When should you use `worker_threads` vs `cluster`?**
> Use **`worker_threads`** to offload CPU-bound tasks (image/video processing, heavy parsing) inside one process with shared memory (`SharedArrayBuffer`). Use **`cluster`** (or PM2/K8s replicas) to run multiple independent server processes across all CPU cores.

**Q3. Why must Express error-handling middleware take 4 arguments `(err, req, res, next)`?**
> Express checks `fn.length === 4` at registration time to identify error middleware and skip it during normal non-error requests.

**Q4. Why do we set `express.json({ limit: '1mb' })`?**
> To protect against Denial-of-Service (DoS) attacks where an attacker sends a 500 MB JSON body to exhaust server RAM and block `JSON.parse`.

<details>
<summary>Quiz 1: Which C library powers Node.js's Event Loop and async thread pool?</summary>
<code>libuv</code>.
</details>

<details>
<summary>Quiz 2: Does an incoming HTTP socket connection consume a libuv thread-pool thread?</summary>
No — network I/O uses OS-level async event notification (epoll/kqueue), not the 4-thread libuv pool.
</details>

<details>
<summary>Quiz 3: Which Node.js utility connects streams while automatically handling backpressure and error cleanup?</summary>
<code>stream.pipeline()</code>.
</details>
