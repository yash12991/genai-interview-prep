# Next.js SSR, SSG, RSC and Routing

![Next.js Rendering: CSR, SSR, SSG, ISR & Server Components](./nextjs-rendering-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Next.js lets you choose **CSR**, **SSR**, **SSG**, or **ISR** per route/component, and uses **React Server Components (RSC)** by default in the App Router to keep bundles small and fetch data securely on the server.

---

## Part 1: Theory & Architecture

### 1. Rendering Modes Comparison

| Mode | When HTML Is Built | Pros | Best For |
| --- | --- | --- | --- |
| **CSR** | In browser via JS | Cheap static hosting | Authenticated dashboards |
| **SSR** | On server per request | Always fresh + SEO | Personalized feeds, live pricing |
| **SSG** | At build time | Fastest (CDN cached) | Docs, blogs, landing pages |
| **ISR** | Build time + background revalidation | CDN speed + periodic freshness | Product catalogs, news |

### 2. React Server Components (RSC) vs Client Components
- **Server Components (default):** Run *only* on the server—zero JS shipped to the browser, can query databases and read env secrets directly. Cannot use `useState`, `useEffect`, or `onClick`.
- **Client Components (`"use client"`):** Hydrated in the browser for interactivity. Keep `"use client"` on small leaf components (buttons, forms) while keeping layouts/data fetching on the server.

---

## Part 2: Practical Coding & Implementation

### App Router Server Component + Streaming `Suspense` + Client Leaf (Next.js / TypeScript)

```tsx
// app/products/page.tsx (Server Component — zero client JS for data fetching)
import { Suspense } from "react";
import { AddToCartButton } from "./AddToCartButton";

async function ProductList() {
  // ISR-style caching: revalidate every 60 seconds
  const res = await fetch("https://api.example.com/products", {
    next: { revalidate: 60 },
  });
  const products: { id: string; name: string }[] = await res.json();

  return (
    <ul>
      {products.map((p) => (
        <li key={p.id}>
          {p.name} <AddToCartButton productId={p.id} />
        </li>
      ))}
    </ul>
  );
}

export default function ProductsPage() {
  return (
    <main>
      <h1>Catalog</h1>
      <Suspense fallback={<p>Loading products...</p>}>
        <ProductList />
      </Suspense>
    </main>
  );
}
```

```tsx
// app/products/AddToCartButton.tsx (Client Component leaf)
"use client";
import { useState } from "react";

export function AddToCartButton({ productId }: { productId: string }) {
  const [added, setAdded] = useState(false);
  return (
    <button onClick={() => setAdded(true)}>
      {added ? "Added ✓" : `Add ${productId}`}
    </button>
  );
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. What is Hydration and what causes a Hydration Mismatch?**
> Hydration is when React attaches JS event listeners to server-rendered HTML. A **hydration mismatch** occurs if the initial client render produces different HTML than the server (e.g., using `Date.now()`, `Math.random()`, or `window` during initial render).

**Q2. What is the main benefit of React Server Components over traditional SSR?**
> Traditional SSR still ships the component's JS bundle to the browser for hydration. RSCs render on the server and **never ship their JS code to the client**, reducing bundle size.

**Q3. When would you use ISR instead of SSR?**
> When a page is shared across many users and can tolerate slight staleness (e.g., 60 seconds) in exchange for instant CDN response times and dramatically lower server load.

<details>
<summary>Quick Quiz 1: Which directive marks a Next.js App Router file as a Client Component?</summary>
<code>"use client"</code> at the very top of the file.
</details>

<details>
<summary>Quick Quiz 2: Can a Server Component directly query a PostgreSQL database?</summary>
Yes — it executes exclusively on the server and never sends database code or secrets to the browser.
</details>
