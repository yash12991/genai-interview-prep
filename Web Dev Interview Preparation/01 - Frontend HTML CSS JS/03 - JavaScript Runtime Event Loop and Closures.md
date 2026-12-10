# JavaScript Runtime, Event Loop and Closures

![JavaScript Runtime: Event Loop, Microtasks & Closures](./js-event-loop-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** JavaScript is **single-threaded** with a **Call Stack**, **Microtask Queue** (`Promise.then`, `await`), and **Macrotask Queue** (`setTimeout`, UI events). Sync code runs first, then **all** Microtasks drain before the next Macrotask.

---

## Part 1: Theory & Architecture

### 1. Event Loop Execution Order
1. Execute synchronous code on the **Call Stack** until empty.
2. Drain the **entire Microtask Queue** (`Promise.then`, `queueMicrotask`, `MutationObserver`)—including new microtasks queued during draining.
3. Run **one Macrotask** (`setTimeout`, `setInterval`, I/O callback), then repeat step 2.

### 2. Closures & Lexical Scope
A **closure** is a function bundled with references to its surrounding lexical environment. Even after the outer function returns, the inner function still accesses those outer variables—powering **debounce**, **memoization**, **currying**, and **React hooks**.

### 3. Hoisting, TDZ, and `this`
- **`var`:** Function-scoped, hoisted and initialized to `undefined`.
- **`let` / `const`:** Block-scoped, hoisted into the **Temporal Dead Zone (TDZ)** (accessing before declaration throws `ReferenceError`).
- **Arrow functions:** Have no own `this` or `arguments`; they capture `this` lexically from their enclosing scope.

---

## Part 2: Practical Coding & Implementation

### Classic Event Loop Output + Production `debounce` Closure (TypeScript)

```typescript
// 1. Event Loop Output Question
console.log("1: sync");
setTimeout(() => console.log("2: macrotask"), 0);
Promise.resolve().then(() => console.log("3: microtask"));
console.log("4: sync");
// Output order: "1: sync" -> "4: sync" -> "3: microtask" -> "2: macrotask"

// 2. Debounce using Closure (must-know frontend coding interview question)
function debounce<T extends (...args: any[]) => void>(fn: T, delayMs: number) {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  return function (this: unknown, ...args: Parameters<T>) {
    if (timerId) clearTimeout(timerId);
    timerId = setTimeout(() => {
      fn.apply(this, args);
    }, delayMs);
  };
}

const onSearch = debounce((query: string) => console.log("Fetching:", query), 300);
onSearch("re");
onSearch("react"); // Only "Fetching: react" runs after 300ms
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why does `Promise.resolve().then(...)` execute before `setTimeout(..., 0)`?**
> Because Promises go to the **Microtask Queue**, which is drained completely after the Call Stack clears and *before* the Event Loop picks the next Macrotask (`setTimeout`).

**Q2. What is a closure and what is a common memory pitfall?**
> A closure retains a reference to its outer scope variables. If a long-lived listener or timer closes over a large DOM node or array, garbage collection cannot free it until the listener/timer is cleaned up.

**Q3. What is the difference between `call`, `apply`, and `bind`?**
> `call(ctx, a, b)` and `apply(ctx, [a, b])` invoke the function immediately with `this = ctx`; `bind(ctx, a)` returns a **new bound function** to invoke later.

<details>
<summary>Quick Quiz 1: Which queue has higher priority after synchronous code finishes?</summary>
The Microtask Queue (Promises / queueMicrotask).
</details>

<details>
<summary>Quick Quiz 2: What error is thrown when accessing a <code>let</code> variable before its declaration?</summary>
<code>ReferenceError</code> (due to the Temporal Dead Zone).
</details>
