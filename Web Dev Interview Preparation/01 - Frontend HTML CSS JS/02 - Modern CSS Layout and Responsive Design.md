# Modern CSS Layout and Responsive Design

![Modern CSS Layout, Specificity & Responsive Design](./css-layout-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Master **Flexbox (1D)**, **CSS Grid (2D)**, **`box-sizing: border-box`**, **Specificity**, and **Mobile-First** units (`rem`, `clamp()`, `minmax()`) to build layouts that adapt cleanly from 360px phones to wide desktops.

---

## Part 1: Theory & Architecture

### 1. Flexbox vs CSS Grid
- **Flexbox (`display: flex`):** 1-dimensional (row *or* column). Best for navbars, toolbars, centering, and wrapping chips.
- **CSS Grid (`display: grid`):** 2-dimensional (rows *and* columns simultaneously). Best for page shells, dashboards, and responsive card grids.

### 2. Box Model & `box-sizing: border-box`
- `content-box` (default): `width` applies only to content; padding & border add extra width (causes overflow bugs).
- `border-box`: `width` includes content + padding + border. Always set `*, *::before, *::after { box-sizing: border-box; }`.

### 3. Specificity & Cascade
Specificity tuple `(ID, Class/Pseudo-class/Attr, Element)`:
1. Inline `style="..."`
2. `#id` `(1, 0, 0)`
3. `.class`, `:hover`, `[type="text"]` `(0, 1, 0)`
4. `div`, `p`, `::before` `(0, 0, 1)`

---

## Part 2: Practical Coding & Implementation

### Responsive Card Grid + Fluid Typography + Sticky Header (CSS)

```css
*, *::before, *::after {
  box-sizing: border-box;
}

/* Fluid heading without extra media queries */
.hero-title {
  font-size: clamp(1.4rem, 2.5vw + 1rem, 2.5rem);
}

/* Auto-responsive grid: 1 col on phone, 2-3 cols on desktop */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 1rem;
}

/* Flexbox navbar with centered items */
.navbar {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0.75rem 1rem;
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. What is the difference between `rem` and `em`?**
> `rem` is relative to the root `<html>` font-size (predictable across nesting), while `em` is relative to the element's (or parent's) font-size (compounds when nested).

**Q2. Why doesn't `z-index` work on a normal `<div>`?**
> `z-index` only applies to positioned elements (`relative`, `absolute`, `fixed`, `sticky`) or flex/grid children. Also, `transform` or `opacity < 1` creates a new **stacking context**.

**Q3. How does `minmax(min(100%, 260px), 1fr)` prevent mobile overflow?**
> On screens narrower than `260px` (or tight padded containers), `min(100%, 260px)` caps the track width at `100%` so cards never overflow horizontally.

<details>
<summary>Quick Quiz 1: Which layout system is 2-dimensional (rows and columns together)?</summary>
CSS Grid.
</details>

<details>
<summary>Quick Quiz 2: Which CSS selector has higher specificity: <code>#nav .item</code> or <code>ul li.item.active</code>?</summary>
<code>#nav .item</code> (1,1,0) beats <code>ul li.item.active</code> (0,2,2).
</details>
