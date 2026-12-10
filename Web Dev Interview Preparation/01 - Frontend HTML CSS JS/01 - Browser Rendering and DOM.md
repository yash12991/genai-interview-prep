# Browser Rendering and DOM

![Browser Rendering Pipeline & Critical Rendering Path](./browser-rendering-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Browsers turn HTML, CSS, and JavaScript into pixels through the **Critical Rendering Path (CRP)**: `HTML → DOM` + `CSS → CSSOM` → `Render Tree` → `Layout (Reflow)` → `Paint` → `Composite`. Optimizing this pipeline prevents **layout thrashing**, render-blocking delays, and poor **Core Web Vitals (LCP, INP, CLS)**.

---

## Part 1: Complete Theory & Architecture

### 1. From URL to Pixels — The Critical Rendering Path (CRP)

When the browser receives HTML bytes over the network:

1. **HTML Parsing → DOM (Document Object Model):**
   - Bytes → Characters → Tokens (`<html>`, `<div>`) → Nodes → **DOM Tree**.
   - Parsing is incremental: the browser can start building the DOM before the entire HTML file finishes downloading.
   - **Gotcha:** When the parser hits a synchronous `<script>` tag without `async`/`defer`, it **pauses HTML parsing** because JS might call `document.write()` or query the DOM.
2. **CSS Parsing → CSSOM (CSS Object Model):**
   - Bytes → Tokens → Nodes → **CSSOM Tree** (cascade & specificity resolved).
   - **CSS is render-blocking:** The browser will not paint the page until the CSSOM is built, because painting unstyled content causes Flash of Unstyled Content (FOUC).
   - **CSS is also script-blocking:** A synchronous `<script>` waits for pending CSSOM construction before executing, in case JS reads computed styles (`getComputedStyle`).
3. **Render Tree Construction:**
   - Combines **DOM + CSSOM** containing **only visible nodes**.
   - Excluded: `<head>`, `<meta>`, `<script>`, and elements with `display: none`.
   - **Included:** Elements with `visibility: hidden` or `opacity: 0` (they still occupy space in layout!).
4. **Layout (Reflow):**
   - Computes exact geometric coordinates `(x, y, width, height)` for every node in the Render Tree based on viewport size and box model.
   - Triggered initially and whenever geometry changes (resizing window, changing `width`, `font-size`, `margin`, adding DOM nodes).
5. **Paint (Rasterization):**
   - Fills in pixels: text, colors, borders, shadows, images across one or more **paint layers**.
6. **Composite:**
   - The GPU combines layers in the correct stacking order (`z-index`, `transform`, `opacity`) to display the final frame (targeting **60fps = 16.6ms per frame**).

---

### 2. Reflow vs Repaint vs Composite-Only

| Operation | What Triggers It | Pipeline Cost |
| --- | --- | --- |
| **Reflow (Layout)** | Changing `width`, `height`, `top`, `left`, `margin`, `padding`, `font-size`, or reading layout properties (`offsetHeight`, `getBoundingClientRect()`) after a write | **Highest** (recomputes Layout → Paint → Composite) |
| **Repaint** | Changing `color`, `background-color`, `visibility`, `box-shadow` | **Medium** (skips Layout; runs Paint → Composite) |
| **Composite-Only** | Animating **`transform`** and **`opacity`** (promoted to GPU layer) | **Lowest** (runs directly on GPU compositor thread) |

> [!WARNING]
> **Layout Thrashing (Forced Synchronous Layout):** Reading a layout property (`el.offsetWidth`) immediately after writing a style (`el.style.width = ...`) inside a loop forces the browser to synchronously flush Layout on *every* iteration. Always **batch all DOM reads first, then batch all DOM writes**.

---

### 3. Script Loading: `<script>`, `async`, and `defer`

| Tag | Downloads | Blocks HTML Parsing? | Execution Order | Best For |
| --- | --- | --- | --- | --- |
| `<script src="...">` | Sync | **Yes** (fetch + exec) | Document order | Legacy / inline critical boot |
| `<script async src="...">` | Parallel | Pauses HTML **during execution** | **Unordered** (runs ASAP when downloaded) | Independent analytics, ads |
| `<script defer src="...">` | Parallel | **No** | **Guaranteed document order** (before `DOMContentLoaded`) | App JS bundles, ES modules (`type="module"` is deferred by default) |

---

### 4. DOM Events: Capturing, Target, Bubbling & Event Delegation

Every DOM event travels in **three phases**:
1. **Capturing Phase:** `window → document → html → body → parent → ...` down to target (`addEventListener(type, fn, { capture: true })`).
2. **Target Phase:** Event reaches `event.target`.
3. **Bubbling Phase (default):** Event bubbles back up `target → parent → ... → document → window`.

- `event.target` = the exact element that was clicked (e.g., `<span>` inside a `<button>`).
- `event.currentTarget` = the element whose listener is currently running.
- `event.stopPropagation()` = stops bubbling further up (use sparingly; can break analytics/menus).
- `event.preventDefault()` = cancels browser default action (e.g., form submit reload, link navigation).

**Event Delegation:** Instead of attaching 1,000 click listeners to 1,000 `<li>` items, attach **one** listener to the parent `<ul>` and inspect `event.target.closest('li')`. Saves memory and automatically works for dynamically added items.

---

### 5. Core Web Vitals (Production Performance Metrics)

| Metric | Measures | Good Threshold | How to Improve |
| --- | --- | --- | --- |
| **LCP** (Largest Contentful Paint) | Loading speed of largest visible image/heading | **< 2.5s** | Preload hero image, SSR/CDN, inline critical CSS, compress images (WebP/AVIF) |
| **INP** (Interaction to Next Paint) | Responsiveness to clicks/taps/keys | **< 200ms** | Break up long JS tasks (>50ms), debounce inputs, avoid layout thrashing |
| **CLS** (Cumulative Layout Shift) | Unexpected visual movement | **< 0.1** | Always set `width`/`height` or `aspect-ratio` on images/ads, reserve skeleton space |

---

## Part 2: Practical Coding & Implementation

### 1. Event Delegation + Dynamic List Handling (TypeScript)

```typescript
interface TaskItem {
  id: string;
  title: string;
  done: boolean;
}

const taskList = document.querySelector<HTMLUListElement>("#task-list");

// Single listener on parent handles clicks on ANY current or future <li> button
taskList?.addEventListener("click", (event: MouseEvent) => {
  const target = event.target as HTMLElement | null;
  if (!target) return;

  const deleteBtn = target.closest<HTMLButtonElement>("button[data-action='delete']");
  if (deleteBtn) {
    const row = deleteBtn.closest<HTMLLIElement>("li[data-id]");
    if (row) {
      console.log("Deleting task:", row.dataset.id);
      row.remove();
    }
    return;
  }

  const row = target.closest<HTMLLIElement>("li[data-id]");
  if (row) {
    row.classList.toggle("completed");
  }
});
```

### 2. Fixing Layout Thrashing + DocumentFragment Batching

```typescript
// BAD: Causes N synchronous reflows (read -> write -> read -> write)
function resizeBad(boxes: HTMLElement[]) {
  for (const box of boxes) {
    const width = box.offsetWidth; // Forces layout!
    box.style.height = `${width * 0.6}px`; // Invalidates layout!
  }
}

// GOOD: Batch all reads, then batch all writes in requestAnimationFrame
function resizeClean(boxes: HTMLElement[]) {
  const widths = boxes.map((box) => box.getBoundingClientRect().width);

  requestAnimationFrame(() => {
    boxes.forEach((box, idx) => {
      box.style.height = `${widths[idx] * 0.6}px`;
    });
  });
}

// Batch DOM insertions with DocumentFragment (1 reflow instead of 1000)
function renderManyItems(container: HTMLElement, items: string[]) {
  const fragment = document.createDocumentFragment();
  for (const text of items) {
    const li = document.createElement("li");
    li.textContent = text; // textContent avoids XSS (never innerHTML for untrusted text!)
    fragment.appendChild(li);
  }
  container.appendChild(fragment);
}
```

### 3. Lazy-Loading Images with `IntersectionObserver`

```typescript
const observer = new IntersectionObserver(
  (entries, obs) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const img = entry.target as HTMLImageElement;
      if (img.dataset.src) {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
      }
      obs.unobserve(img);
    }
  },
  { rootMargin: "200px 0px" } // Preload 200px before entering viewport
);

document.querySelectorAll<HTMLImageElement>("img[data-src]").forEach((img) => {
  observer.observe(img);
});
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Explain what happens from the moment the browser receives HTML until pixels appear on screen.**
> The browser parses HTML into the **DOM** and CSS into the **CSSOM**, combines visible nodes into the **Render Tree**, computes box positions in **Layout (Reflow)**, draws pixels in **Paint**, and merges GPU layers in **Composite**.

**Q2. What is the difference between `display: none`, `visibility: hidden`, and `opacity: 0`?**
> `display: none` removes the element from the Render Tree (takes zero space). `visibility: hidden` keeps it in Layout (occupies space) but skips Paint and pointer events. `opacity: 0` keeps it in Layout, Paint, and pointer events, and can be GPU-composited.

**Q3. Why is `<script defer>` preferred over `<script async>` for application scripts?**
> Both download in parallel without blocking HTML parsing, but `defer` waits until HTML is fully parsed and guarantees execution in **document order**, whereas `async` pauses HTML parsing the moment it finishes downloading and runs in arbitrary order.

**Q4. What is Layout Thrashing and how do you fix it?**
> Layout thrashing occurs when JS repeatedly interleaves DOM writes and layout reads (`offsetHeight`, `getBoundingClientRect`) in a loop, forcing synchronous reflows. Fix it by batching all reads before all writes (or using `requestAnimationFrame`).

**Q5. What is Event Delegation and what are its benefits?**
> Attaching one listener on a parent element and using `event.target.closest(...)` via event bubbling. It reduces memory overhead and automatically handles dynamically inserted child nodes.

**Q6. What is the difference between `DOMContentLoaded` and `load`?**
> `DOMContentLoaded` fires when the HTML is parsed and deferred scripts have executed (without waiting for images/stylesheets). `load` fires only after *all* subresources (images, fonts, CSS, iframes) have finished loading.

**Q7. How do you prevent Cumulative Layout Shift (CLS)?**
> Always specify `width` and `height` (or CSS `aspect-ratio`) on images, videos, and ad slots, reserve space for async banners/skeletons, and use `font-display: swap` with fallback font metrics.

<details>
<summary>Quiz 1: Which two CSS properties can be animated on the GPU compositor without triggering Reflow or Paint?</summary>
<code>transform</code> and <code>opacity</code>.
</details>

<details>
<summary>Quiz 2: Does <code>visibility: hidden</code> exclude an element from the Render Tree?</summary>
No — it remains in the Render Tree and occupies layout space (unlike <code>display: none</code>).
</details>

<details>
<summary>Quiz 3: What is the difference between <code>event.target</code> and <code>event.currentTarget</code>?</summary>
<code>event.target</code> is the element that triggered the event; <code>event.currentTarget</code> is the element the event listener is attached to.
</details>

<details>
<summary>Quiz 4: Why is <code>textContent</code> safer than <code>innerHTML</code> for user-supplied strings?</summary>
<code>textContent</code> inserts raw text without parsing HTML, preventing Cross-Site Scripting (XSS).
</details>
