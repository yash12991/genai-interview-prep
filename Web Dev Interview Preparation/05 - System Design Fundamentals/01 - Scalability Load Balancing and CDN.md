# Scalability, Load Balancing and CDN

![Scalability, Load Balancing & CDN Architecture](./scalability-lb-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Scale web architectures **horizontally** with **stateless app servers** behind an **L7 Load Balancer**, offload static & cacheable responses to an **Edge CDN**, and use **Consistent Hashing** to distribute stateful caches/shards without massive cache-miss storms on resize.

---

## Part 1: Complete Theory & Architecture

### 1. Vertical vs Horizontal Scaling

| Dimension | Vertical Scaling (Scale Up) | Horizontal Scaling (Scale Out) |
| --- | --- | --- |
| **How** | Bigger CPU, RAM, NVMe on 1 machine | Add more machines behind a Load Balancer |
| **Complexity** | Simple (no distributed state) | Requires **stateless** servers, LB, shared Redis/DB |
| **Ceiling** | Hardware limits & diminishing returns | Virtually unlimited elasticity |
| **Availability** | Single Point of Failure (SPOF) | High Availability (survives node crashes) |

**Stateless Server Rule:** Never store login sessions, WebSocket state, or uploaded files on local server RAM/disk if scaling horizontally. Store sessions in **Redis/JWT** and files in **Object Storage (S3)**.

### 2. Load Balancing (L4 vs L7 & Routing Algorithms)
- **Layer 4 (Transport LB):** Routes based on IP + TCP/UDP port without inspecting HTTP payloads. Ultra-fast packet forwarding (handles millions of connections/sec).
- **Layer 7 (Application LB — NGINX, Envoy, AWS ALB):** Terminates TLS, inspects URL path (`/api/*` vs `/static/*`), headers, and cookies, and performs HTTP health checks.
- **Routing Algorithms:**
  - **Round Robin / Weighted Round Robin:** Cycles through servers (weighted handles heterogeneous hardware).
  - **Least Connections:** Sends next request to server with fewest active connections (best when request durations vary widely, e.g., AI streaming).
  - **Consistent Hashing:** Maps servers and keys to a `0..2^32-1` ring so adding/removing 1 server only remaps ~$1/N$ of keys!

### 3. Content Delivery Networks (CDNs)
A CDN caches assets at geographically distributed **Edge PoPs** close to users, cutting network RTT from ~200ms to ~15ms and shielding your origin servers.
- **Pull CDN:** Edge fetches from origin on first miss, then caches per `Cache-Control` headers.
- **Push CDN:** You upload assets directly to CDN edge storage.
- **Cache Busting:** Serve JS/CSS with content-hashed filenames (`app.9f3a1c.js`) + `Cache-Control: public, max-age=31536000, immutable`, while keeping `index.html` at `Cache-Control: no-cache` (always revalidates ETag).

---

## Part 2: Practical Coding & Implementation

### 1. Consistent Hashing Ring with Virtual Nodes (TypeScript)

```typescript
import crypto from "node:crypto";

export class ConsistentHashRing {
  private ring = new Map<number, string>();
  private sortedHashes: number[] = [];

  constructor(private virtualNodes = 100) {}

  private hash(key: string): number {
    const hex = crypto.createHash("md5").update(key).digest("hex");
    return parseInt(hex.slice(0, 8), 16);
  }

  addServer(serverId: string): void {
    for (let i = 0; i < this.virtualNodes; i++) {
      const h = this.hash(`${serverId}#vn${i}`);
      this.ring.set(h, serverId);
      this.sortedHashes.push(h);
    }
    this.sortedHashes.sort((a, b) => a - b);
  }

  removeServer(serverId: string): void {
    for (let i = 0; i < this.virtualNodes; i++) {
      const h = this.hash(`${serverId}#vn${i}`);
      this.ring.delete(h);
    }
    this.sortedHashes = Array.from(this.ring.keys()).sort((a, b) => a - b);
  }

  getServer(requestKey: string): string | undefined {
    if (this.sortedHashes.length === 0) return undefined;
    const h = this.hash(requestKey);

    // Binary search for first hash >= h (clockwise wrap-around)
    let lo = 0;
    let hi = this.sortedHashes.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (this.sortedHashes[mid] >= h) hi = mid - 1;
      else lo = mid + 1;
    }
    const targetHash = this.sortedHashes[lo % this.sortedHashes.length];
    return this.ring.get(targetHash);
  }
}
```

### 2. CDN & Browser `Cache-Control` Headers in Express

```typescript
import express from "express";
const app = express();

// Immutable versioned static assets (cached 1 year at CDN + Browser)
app.use("/assets", (_req, res, next) => {
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  next();
});

// HTML entry point (always revalidate with origin via ETag)
app.get("/", (_req, res) => {
  res.setHeader("Cache-Control", "no-cache");
  res.sendFile("index.html", { root: "./docs" });
});
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why is `hash(key) % N` bad for distributed caching, and how does Consistent Hashing fix it?**
> With `hash(key) % N`, adding or removing 1 cache server changes `N`, remapping nearly 100% of keys and causing a massive DB stampede. **Consistent Hashing** places servers and keys on a ring so only ~$1/N$ keys move when a server joins/leaves.

**Q2. What is the difference between `Cache-Control: no-cache` and `Cache-Control: no-store`?**
> `no-cache` *does* store the response, but requires revalidating (`ETag` / `304 Not Modified`) with the origin before using it. `no-store` forbids storing the response in any browser or CDN cache (use for sensitive banking/medical data).

**Q3. Why does an L7 Load Balancer need TLS termination?**
> To inspect HTTP paths, headers, and cookies for smart routing, the LB must decrypt the TLS traffic (or re-encrypt on internal hop). L4 LBs forward encrypted TCP packets without decrypting.

<details>
<summary>Quiz 1: Which LB algorithm is best when some requests take 50ms and others take 10s?</summary>
Least Connections.
</details>

<details>
<summary>Quiz 2: Why do we add Virtual Nodes to a Consistent Hashing ring?</summary>
To ensure uniform key distribution across physical servers and avoid hot spots when a node fails.
</details>

<details>
<summary>Quiz 3: Which header value forbids caching sensitive data anywhere (browser or CDN)?</summary>
<code>Cache-Control: no-store</code>.
</details>
