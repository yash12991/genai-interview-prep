# Scalability, Load Balancing and CDN

![Scalability, Load Balancing & CDN Architecture](./scalability-lb-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Scale web systems **horizontally** using **stateless servers** behind an **L7 Load Balancer**, offload static/cacheable traffic to an **Edge CDN**, and use **Consistent Hashing** when routing to stateful caches or shards.

---

## Part 1: Theory & Architecture

### 1. Vertical vs Horizontal Scaling
- **Vertical (Scale Up):** Upgrade one machine's CPU/RAM. Simple, no distributed complexity, *but* hits hardware limits and creates a Single Point of Failure (SPOF).
- **Horizontal (Scale Out):** Add more machines behind a Load Balancer. Elastic, fault-tolerant, requires **stateless** app servers (store sessions in Redis/JWT, files in S3).

### 2. Load Balancing (L4 vs L7 & Algorithms)
- **L4 (Transport):** Routes by IP/port without inspecting HTTP payloads (ultra-low latency).
- **L7 (Application):** Inspects URL paths (`/api` vs `/static`), headers, cookies, and terminates TLS.
- **Consistent Hashing:** Maps servers and keys onto a hash ring so adding/removing 1 server only remaps ~$1/N$ of keys instead of invalidating the entire cache.

---

## Part 2: Practical Coding & Implementation

### Consistent Hashing Ring (TypeScript — Classic System Design Coding)

```typescript
import crypto from "node:crypto";

export class ConsistentHashRing {
  private ring = new Map<number, string>();
  private sortedKeys: number[] = [];

  constructor(private virtualNodes = 100) {}

  private hash(value: string): number {
    const digest = crypto.createHash("md5").update(value).digest("hex");
    return parseInt(digest.slice(0, 8), 16);
  }

  addNode(node: string) {
    for (let i = 0; i < this.virtualNodes; i++) {
      const h = this.hash(`${node}#${i}`);
      this.ring.set(h, node);
      this.sortedKeys.push(h);
    }
    this.sortedKeys.sort((a, b) => a - b);
  }

  getNode(key: string): string | undefined {
    if (this.sortedKeys.length === 0) return undefined;
    const h = this.hash(key);
    // Binary search for first ring key >= h (wrap around to 0)
    let lo = 0, hi = this.sortedKeys.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (this.sortedKeys[mid] >= h) hi = mid - 1;
      else lo = mid + 1;
    }
    const target = this.sortedKeys[lo % this.sortedKeys.length];
    return this.ring.get(target);
  }
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why do we use Virtual Nodes in Consistent Hashing?**
> With only 1 point per server on the hash ring, distribution can be skewed. Adding 100+ virtual nodes per physical server spreads keys evenly and balances load when a node fails.

**Q2. How do you invalidate cached assets on a CDN immediately after a deploy?**
> Use **content-hashed filenames** (e.g., `app.8f3a1.js`) with `Cache-Control: public, max-age=31536000, immutable`, while keeping `index.html` short-lived (`no-cache`).

<details>
<summary>Quick Quiz 1: Which Load Balancer layer can route <code>/api/*</code> to Node servers and <code>/static/*</code> to S3?</summary>
Layer 7 (Application Load Balancer).
</details>

<details>
<summary>Quick Quiz 2: What happens if you store user login sessions in local Node.js memory behind a round-robin LB?</summary>
Users get logged out whenever the Load Balancer routes their next request to a different server instance.
</details>
