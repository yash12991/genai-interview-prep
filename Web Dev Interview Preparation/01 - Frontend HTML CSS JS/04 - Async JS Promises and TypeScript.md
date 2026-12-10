# Async JS, Promises and TypeScript

![Async JS, Promise Combinators & TypeScript Essentials](./async-ts-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Write fast, resilient async code by parallelizing independent awaits (`Promise.all` / `allSettled`), cancelling stale fetches (`AbortController`), and modeling UI/API states safely in **TypeScript** with **generics**, **`unknown`**, and **discriminated unions**.

---

## Part 1: Theory & Architecture

### 1. Promise Combinators Comparison

| Method | Resolves When | Rejects When | Best Use Case |
| --- | --- | --- | --- |
| `Promise.all` | All promises fulfill | **First** promise rejects (fail-fast) | Loading required dashboard data in parallel |
| `Promise.allSettled` | All promises settle | Never rejects | Batch notifications/logs where partial success is okay |
| `Promise.race` | First promise settles | First settled promise rejects | Enforcing a timeout against a fetch |
| `Promise.any` | First promise **fulfills** | **All** promises reject (`AggregateError`) | Querying redundant mirrors/CDNs |

### 2. TypeScript: `unknown` vs `any` and `interface` vs `type`
- **`any`** turns off type checking completely; **`unknown`** accepts any value *safely* by forcing you to narrow its type (`typeof`, `in`, Zod) before using it.
- **`interface`:** Best for object contracts and class `implements` (supports declaration merging).
- **`type`:** Supports unions (`"idle" | "loading"`), intersections (`&`), tuples, and mapped/conditional types.

---

## Part 2: Practical Coding & Implementation

### Safe Generic Fetch with `AbortController` + Discriminated Union (TypeScript)

```typescript
type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

async function fetchJson<T>(url: string, timeoutMs = 5000): Promise<Result<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, error: "Request timed out or aborted" };
    }
    return { ok: false, error: err instanceof Error ? err.message : "Unknown error" };
  } finally {
    clearTimeout(timer);
  }
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why should you avoid sequential `await` inside a loop for independent API calls?**
> Sequential `await` turns $N$ independent 200ms requests into $200 \times N$ ms total latency. Launch them concurrently and await `Promise.all(...)` or `Promise.allSettled(...)`.

**Q2. What is the difference between `unknown` and `any` in TypeScript?**
> `any` disables the type checker; `unknown` is the type-safe top type that requires explicit type narrowing before accessing properties or calling methods.

**Q3. How do Discriminated Unions eliminate impossible UI states?**
> Instead of `{ loading: boolean; error?: string; data?: User }` (where `loading: true` and `error` could both exist), a discriminated union on `status: "loading" | "success" | "error"` guarantees each state only has its valid fields.

<details>
<summary>Quick Quiz 1: Which Promise combinator never rejects and returns every outcome's status?</summary>
<code>Promise.allSettled</code>.
</details>

<details>
<summary>Quick Quiz 2: Which built-in browser API cancels an in-flight <code>fetch()</code> request?</summary>
<code>AbortController</code> (passing <code>controller.signal</code> to <code>fetch</code>).
</details>
