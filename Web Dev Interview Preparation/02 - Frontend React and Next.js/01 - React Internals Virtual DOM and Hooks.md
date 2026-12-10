# React Internals, Virtual DOM and Hooks

![React Internals: Fiber, Reconciliation & Hooks](./react-hooks-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** React renders UI declaratively using a **Fiber tree** split into an interruptible **Render Phase** (diffing / reconciliation) and a synchronous **Commit Phase** (DOM updates). Hooks rely on **consistent call order** on every render.

---

## Part 1: Theory & Architecture

### 1. Virtual DOM, Fiber & Reconciliation
- **Render Phase:** React calls your component functions to build a new Work-In-Progress Fiber tree and diffs it against the current Fiber tree (can be paused/prioritized in React 18+).
- **Commit Phase:** React applies the minimal DOM mutations synchronously, then runs `useLayoutEffect` (before paint) and `useEffect` (after paint).
- **Why `key` matters:** React matches list items by `key` across renders. Using array `index` as `key` breaks component state and inputs when items are inserted, deleted, or reordered.

### 2. Core Hooks Summary
- **`useState` / `useReducer`:** Triggers re-render. Use functional updates (`setCount(c => c + 1)`) when next state depends on previous state.
- **`useEffect`:** Synchronizes with external systems (fetches, subscriptions, timers). Return a cleanup function to prevent race conditions and leaks.
- **`useRef`:** Holds a mutable `.current` value across renders *without* triggering re-renders (DOM refs, timer IDs).

### 3. Why Can't Hooks Be Called Conditionally?
React tracks hooks per component as a **singly linked list** on the Fiber node matched by **call order**. Calling a hook inside an `if` or loop shifts hook slots on subsequent renders.

---

## Part 2: Practical Coding & Implementation

### Custom `useDebounce` Hook + Race-Safe `useEffect` Fetch (React + TypeScript)

```tsx
import { useEffect, useState } from "react";

// 1. Custom Hook: useDebounce
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer); // cleanup on value change or unmount
  }, [value, delayMs]);

  return debounced;
}

// 2. Race-Condition-Safe Search Component using AbortController
export function UserSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    fetch(`/api/users?q=${encodeURIComponent(debouncedQuery)}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => setResults(data.items ?? []))
      .catch((err) => {
        if (err.name !== "AbortError") console.error(err);
      });

    return () => controller.abort(); // cancels stale in-flight request!
  }, [debouncedQuery]);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." />
      <ul>
        {results.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. What is the difference between `useEffect` and `useLayoutEffect`?**
> `useEffect` runs asynchronously *after* the browser paints the screen (non-blocking). `useLayoutEffect` runs synchronously *after* DOM mutations but *before* paint—use it only for measuring DOM layout (e.g., tooltip positioning) to avoid visual flicker.

**Q2. What is a stale closure in React hooks?**
> When a callback inside `useEffect` or `setTimeout` captures an old state/prop value because it wasn't listed in the dependency array or didn't use a functional state updater (`prev => ...`).

**Q3. Why does React 18+ batch state updates even inside `setTimeout` and `fetch`?**
> React 18 introduced **Automatic Batching**, grouping multiple `setState` calls inside promises, timeouts, and native event handlers into a single re-render.

<details>
<summary>Quick Quiz 1: Why should you avoid using array index as a React <code>key</code> on dynamic lists?</summary>
Reordering, inserting, or deleting items shifts indices, causing React to reuse the wrong component state/DOM nodes.
</details>

<details>
<summary>Quick Quiz 2: Which hook stores a mutable value without causing a re-render?</summary>
<code>useRef</code>.
</details>
