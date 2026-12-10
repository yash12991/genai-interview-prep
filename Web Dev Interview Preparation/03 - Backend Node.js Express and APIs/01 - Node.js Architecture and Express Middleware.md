# Node.js Architecture and Express Middleware

![Node.js Architecture & Express Middleware Pipeline](./nodejs-express-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Node.js excels at **I/O-bound concurrency** using a single-threaded **Event Loop** + **libuv** non-blocking I/O. Express structures HTTP handling as a composable **middleware pipeline** ending in a 4-argument centralized error handler.

---

## Part 1: Theory & Architecture

### 1. How Node.js Handles Concurrency
- **Single Main Thread (V8):** Runs JavaScript callbacks. Blocking it with heavy CPU loops or `fs.readFileSync` stalls *all* incoming requests.
- **libuv + OS Kernel:** Network sockets use OS async primitives (`epoll`/`kqueue`), while file I/O, DNS, and crypto use the **libuv thread pool** (default 4 threads).
- **Scaling:** Use **`worker_threads`** for CPU-heavy work (image resizing, PDF parsing) and **`cluster` / PM2 / Kubernetes replicas** to utilize all CPU cores.

### 2. Express Middleware Pipeline
Middleware functions have signature `(req, res, next)` and run in registration order:
`Security Headers (Helmet) → CORS → Rate Limiter → JSON Body Parser → Auth Middleware → Zod Validation → Route Handler → Error Middleware (err, req, res, next)`.

---

## Part 2: Practical Coding & Implementation

### Production Express Router with Zod Validation, Error Handler & Graceful Shutdown (TypeScript)

```typescript
import express, { NextFunction, Request, Response } from "express";
import { z } from "zod";

const app = express();
app.use(express.json({ limit: "1mb" }));

// 1. Validation Middleware Factory
const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
});

function validateBody<T>(schema: z.ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
    }
    req.body = parsed.data;
    next();
  };
}

// 2. Route Handler
app.post("/api/users", validateBody(CreateUserSchema), async (req, res, next) => {
  try {
    // Simulate async DB insert
    res.status(201).json({ id: "u_101", ...req.body });
  } catch (err) {
    next(err); // Forward async errors to error middleware
  }
});

// 3. Centralized 4-Argument Error Middleware (must be registered last)
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(err.status ?? 500).json({ error: err.message || "Internal Server Error" });
});

// 4. Graceful Shutdown
const server = app.listen(3000, () => console.log("Listening on :3000"));
process.on("SIGTERM", () => {
  server.close(() => {
    // Close DB/Redis pools here before exiting
    process.exit(0);
  });
});
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why is Node.js good for APIs/chat apps but bad for heavy CPU computation?**
> Because one main thread runs all JS callbacks. Async I/O (DB, HTTP) doesn't block the thread, whereas heavy CPU loops block every other user's request.

**Q2. What is the difference between `process.nextTick()` and `setImmediate()`?**
> `process.nextTick()` runs immediately after the current operation *before* the Event Loop continues (can starve I/O if nested); `setImmediate()` runs in the **Check** phase after I/O callbacks.

**Q3. Why must Express error middleware have 4 parameters `(err, req, res, next)`?**
> Express inspects `fn.length === 4` to distinguish error-handling middleware from normal `(req, res, next)` middleware.

<details>
<summary>Quick Quiz 1: What happens if you call <code>fs.readFileSync()</code> inside an Express route handler?</summary>
It blocks the single Node.js main thread, stalling all other concurrent requests until the file read finishes.
</details>

<details>
<summary>Quick Quiz 2: Which Node.js module runs CPU-intensive JavaScript in parallel inside the same process?</summary>
<code>worker_threads</code>.
</details>
