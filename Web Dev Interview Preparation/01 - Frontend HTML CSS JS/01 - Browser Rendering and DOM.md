# Browser Rendering and DOM

![Browser Rendering Pipeline & Critical Rendering Path](./browser-rendering-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Browsers turn HTML, CSS, and JS into pixels through the **Critical Rendering Path (DOM → CSSOM → Render Tree → Layout → Paint → Composite)**. Understanding this pipeline is key to avoiding **layout thrashing**, blocking scripts, and poor **Core Web Vitals**.

---

## Part 1: Theory & Architecture

### 1. Critical Rendering Path (CRP)
1. **HTML → DOM:** Browser parses HTML bytes into a tree of DOM nodes.
2. **CSS → CSSOM:** Browser parses CSS into the CSS Object Model (render-blocking).
3. **Render Tree:** Combines DOM + CSSOM, excluding hidden elements (`display: none`, `<head>`). Note: `visibility: hidden` *is* in the Render Tree because it still occupies layout space.
4. **Layout (Reflow):** Computes exact `(x, y, width, height)` box geometry.
5. **Paint:** Fills in pixels (text, colors, shadows, borders) onto layers.
6. **Composite:** GPU merges layers onto the screen.

### 2. Reflow vs Repaint vs Composite
- **Reflow (Layout):** Triggered by changing geometry (`width`, `height`, `margin`, `top`, reading `offsetHeight` after a write). Expensive!
- **Repaint:** Changing visual appearance without geometry (`color`, `background-color`).
- **Composite-Only (Fastest):** `transform` and `opacity` run on the GPU compositor thread without triggering Layout or Paint.

### 3. `<script>` vs `async` vs `defer`

| Attribute | HTML Parsing | Execution Timing | Order Guaranteed? |
| --- | --- | --- | --- |
| `<script>` | Paused during fetch & run | Immediately | Yes |
| `<script async>` | Continues during fetch; pauses to run | As soon as downloaded | No (analytics/ads) |
| `<script defer>` | Never paused | After HTML finishes parsing | **Yes** (best for app JS) |

---

## Part 2: Practical Coding & Implementation

### Event Delegation + Avoiding Layout Thrashing (TypeScript / JS)

```typescript
// 1. Event Delegation: 1 listener on parent instead of N listeners on children
const listEl = document.querySelector<HTMLUListElement>("#todo-list");

listEl?.addEventListener("click", (event: MouseEvent) => {
  const target = event.target as HTMLElement | null;
  const item = target?.closest<HTMLLIElement>("li[data-id]");
  if (!item) return;

  console.log("Clicked item:", item.dataset.id);
});

// 2. Avoiding Layout Thrashing (batch DOM reads before DOM writes)
function resizeCardsCleanly(cards: HTMLElement[]): void {
  // Batch ALL reads first (1 layout calculation)
  const widths = cards.map((card) => card.getBoundingClientRect().width);

  // Batch ALL writes together using requestAnimationFrame
  requestAnimationFrame(() => {
    cards.forEach((card, i) => {
      card.style.height = `${widths[i] * 0.5}px`;
    });
  });
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. What is the difference between `display: none` and `visibility: hidden` in the Render Tree?**
> `display: none` removes the element from the Render Tree completely (takes zero space). `visibility: hidden` keeps it in the Render Tree and Layout (occupies space) but skips painting it.

**Q2. What is Event Delegation and why is it useful?**
> Attaching a single event listener to a common parent element and relying on **event bubbling** (`event.target.closest(...)`) instead of attaching listeners to every child—reducing memory usage and handling dynamically added elements automatically.

**Q3. What are the three Core Web Vitals?**
> **LCP** (Largest Contentful Paint — loading `< 2.5s`), **INP** (Interaction to Next Paint — responsiveness `< 200ms`), and **CLS** (Cumulative Layout Shift — visual stability `< 0.1`).

<details>
<summary>Quick Quiz 1: Which two CSS properties can be animated on the GPU without triggering Layout or Paint?</summary>
<code>transform</code> and <code>opacity</code>.
</details>

<details>
<summary>Quick Quiz 2: Which script attribute preserves execution order and runs after HTML parsing?</summary>
<code>defer</code>.
</details>
