# Database Sharding, Replication and CAP

![Database Replication, Sharding & CAP Theorem](./sharding-cap-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Use **Primary-Replica Replication** to scale **reads**, **Horizontal Sharding** (partitioning by a high-cardinality shard key) to scale **writes & storage**, and the **CAP Theorem** to decide between **Consistency (CP)** and **Availability (AP)** during network partitions.

---

## Part 1: Theory & Architecture

### 1. Replication vs Sharding
- **Replication:** Copies the *same* data to multiple nodes. Primary handles writes; Read Replicas handle `SELECT`s. Watch out for **replication lag** (read-your-own-writes inconsistency).
- **Sharding (Horizontal Partitioning):** Splits rows across independent DB instances (`Shard 0`, `Shard 1`, `Shard 2`). Needed when a single Primary cannot handle write throughput or disk size.

### 2. CAP Theorem
In a distributed system, network partitions (**P**) are inevitable—so when a partition happens, you must choose between:
- **CP (Consistency):** Every read receives the most recent write or an error (banking, inventory, distributed locks).
- **AP (Availability):** Every request receives a non-error response, even if it might be slightly stale (**Eventual Consistency** — social feeds, likes, DNS).

---

## Part 2: Practical Coding & Implementation

### Read/Write Splitting Router + Consistent Shard Resolver (TypeScript)

```typescript
import { Pool } from "pg";

const primaryPool = new Pool({ connectionString: process.env.PRIMARY_DB_URL });
const replicaPool = new Pool({ connectionString: process.env.REPLICA_DB_URL });

// 1. Read-Your-Own-Writes Safe Router
export function getDbPool(isWrite: boolean, recentlyWrote: boolean): Pool {
  if (isWrite || recentlyWrote) return primaryPool;
  return replicaPool;
}

// 2. Consistent Shard Lookup by High-Cardinality Key (e.g., userId)
export function getShardIndex(userId: string, totalShards: number): number {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) >>> 0;
  }
  return hash % totalShards;
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. What makes a good Shard Key?**
> High cardinality (many distinct values) and even distribution of reads/writes—such as `user_id` or `tenant_id`. Avoid low-cardinality keys like `country` or monotonically increasing timestamps (which create hot shards).

**Q2. How do you solve the "Read-Your-Own-Writes" problem with async Read Replicas?**
> Route reads to the Primary for a short window (e.g., 2 seconds after a user's own write, tracked via cookie/Redis), or read from Primary only for critical user-profile mutations.

<details>
<summary>Quick Quiz 1: Which scaling technique helps when your database is overwhelmed by 95% SELECT reads?</summary>
Primary-Replica Read Replication.
</details>

<details>
<summary>Quick Quiz 2: Under CAP theorem, what does a CP system sacrifice during a network partition?</summary>
Availability (it rejects writes/reads on the partitioned minority rather than serving stale data).
</details>
