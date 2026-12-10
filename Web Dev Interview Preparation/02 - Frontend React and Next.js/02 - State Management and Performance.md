# State Management and Performance

![React State Management & Performance Optimization](./react-performance-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Keep state as **local** as possible, use **TanStack Query / SWR** for server state (don't dump API caches into Redux), and optimize React performance via **composition**, **memoization** (`React.memo`, `useMemo`, `useCallback`), **code splitting**, and **virtualization**.

---

## Part 1: Theory & Architecture

### 1. State Management Taxonomy
- **Local UI State (`useState` / `useReducer`):** Modals, form fields, toggles.
- **Server Cache State (TanStack Query / SWR):** Handles caching, deduplication, background refetching, and optimistic updates.
- **Global Client State (Context / Zustand / Redux Toolkit):**
  - **Context API pitfall:** Any change to the Context `value` re-renders *every* consumer component. Great for low-frequency data (theme, locale, auth), poor for high-frequency state unless split.
  - **Zustand / Redux Toolkit:** Uses **selectors** (`useStore(s => s.count)`) so only components subscribed to the changed slice re-render.
- **URL State:** Filters, search queries, pagination (`URLSearchParams`)—shareable and survives refresh.

### 2. Memoization & Bundle Optimization
- **`React.memo`:** Skips re-rendering a child if its props haven't changed (shallow comparison).
- **`useMemo` / `useCallback`:** Stabilize expensive computed values or callback references passed to `React.memo` children.
- **`React.lazy` + `Suspense`:** Splits heavy routes/charts into separate chunks loaded on demand.
- **Virtualization:** Renders only visible viewport rows for 10k+ item lists.

---

## Part 2: Practical Coding & Implementation

### Memoized List Item + `useCallback` + `React.lazy` (React + TypeScript)

```tsx
import React, { Suspense, memo, useCallback, useMemo, useState } from "react";

const HeavyChart = React.lazy(() => import("./HeavyChart"));

interface RowProps {
  id: string;
  label: string;
  onSelect: (id: string) => void;
}

// Only re-renders when id, label, or onSelect reference changes
const Row = memo(function Row({ id, label, onSelect }: RowProps) {
  return (
    <li>
      <button onClick={() => onSelect(id)}>{label}</button>
    </li>
  );
});

export function Dashboard({ items }: { items: { id: string; label: string; score: number }[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [minScore, setMinScore] = useState(0);

  // Cache expensive filter/sort
  const topItems = useMemo(
    () => items.filter((item) => item.score >= minScore).sort((a, b) => b.score - a.score),
    [items, minScore]
  );

  // Stable callback reference so <Row /> doesn't re-render when minScore changes
  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  return (
    <div>
      <p>Selected: {selectedId ?? "None"}</p>
      <ul>
        {topItems.map((item) => (
          <Row key={item.id} id={item.id} label={item.label} onSelect={handleSelect} />
        ))}
      </ul>
      <Suspense fallback={<p>Loading chart...</p>}>
        <HeavyChart selectedId={selectedId} />
      </Suspense>
    </div>
  );
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why shouldn't you use React Context for high-frequency state updates (like mouse position or rapidly changing forms)?**
> Whenever a Context Provider's value changes, **all** components calling `useContext(ThatContext)` re-render, even if they only use an unchanged field. Use Zustand/Redux selectors or split contexts instead.

**Q2. When does `React.memo` fail to prevent a re-render?**
> When the parent passes a new inline object (`style={{}}`), inline array, or inline arrow function (`onClick={() => ...}`) on every render, because `Object.is` sees a new reference.

**Q3. How do you optimize rendering a table with 50,000 rows?**
> Use **pagination** or **list virtualization** (e.g., TanStack Virtual / `react-window`) so only the ~20 visible DOM nodes are mounted at once.

<details>
<summary>Quick Quiz 1: Which library category is best for caching and deduplicating REST API responses in React?</summary>
Server-state libraries like TanStack Query (React Query) or SWR.
</details>

<details>
<summary>Quick Quiz 2: What React API splits a heavy component into a separate on-demand JS bundle?</summary>
<code>React.lazy()</code> paired with <code>&lt;Suspense&gt;</code>.
</details>
