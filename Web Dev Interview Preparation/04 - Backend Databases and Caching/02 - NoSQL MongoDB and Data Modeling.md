# NoSQL, MongoDB and Data Modeling

![NoSQL, MongoDB & Schema Modeling](./nosql-modeling-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Model NoSQL schemas around your **query patterns**, not just entities. In MongoDB, **embed** data that is bounded and read together; **reference** unbounded or frequently shared entities, and order compound indexes using the **ESR (Equality → Sort → Range)** rule.

---

## Part 1: Theory & Architecture

### 1. Embedding vs Referencing
- **Embed (Denormalized):** Store child data inside the parent document (e.g., an order's shipping address). Gives single-query reads with no joins, *but* never embed unbounded arrays (MongoDB has a **16 MB** document limit).
- **Reference (Normalized):** Store `userId` in `orders` and query/aggregate separately. Best for 1-to-many (`100k` comments) or many-to-many relationships.

### 2. The ESR Rule for Compound Indexes
When creating a compound index in MongoDB, order fields by:
1. **E**quality matches (`status: "paid"`)
2. **S**ort fields (`createdAt: -1`)
3. **R**ange filters (`total: { $gte: 100 }`)

---

## Part 2: Practical Coding & Implementation

### MongoDB Aggregation Pipeline + ESR Compound Index (TypeScript)

```typescript
import { Collection, Db } from "mongodb";

interface OrderDoc {
  tenantId: string;
  status: "paid" | "pending";
  total: number;
  createdAt: Date;
}

export async function setupAndQueryOrders(db: Db) {
  const orders: Collection<OrderDoc> = db.collection("orders");

  // 1. ESR Compound Index: Equality (tenantId, status) -> Sort (createdAt) -> Range (total)
  await orders.createIndex({ tenantId: 1, status: 1, createdAt: -1, total: 1 });

  // 2. Aggregation Pipeline: Revenue by status for a tenant
  const summary = await orders
    .aggregate([
      { $match: { tenantId: "hosp-1", status: "paid", total: { $gte: 50 } } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: "$status", count: { $sum: 1 }, revenue: { $sum: "$total" } } },
    ])
    .toArray();

  return summary;
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. When would you choose MongoDB over PostgreSQL (and vice versa)?**
> Choose **PostgreSQL** when you need complex multi-table joins, strict relational integrity, and financial ACID transactions. Choose **MongoDB** when documents have nested/evolving schemas and are naturally read/written as self-contained aggregates.

**Q2. What is the 16 MB limit in MongoDB and how does it affect schema design?**
> A single BSON document cannot exceed 16 MB. Unbounded arrays (like activity logs or comments) must be stored in a separate collection with a reference (`postId`) instead of embedded.

<details>
<summary>Quick Quiz 1: What does the ESR rule stand for in MongoDB indexing?</summary>
Equality → Sort → Range.
</details>

<details>
<summary>Quick Quiz 2: Which NoSQL family is Redis an example of?</summary>
In-memory Key-Value / Data Structure store.
</details>
