# SQL, Indexing, Transactions and Joins

![SQL: B-Tree Indexing, ACID Transactions & Joins](./sql-indexing-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Relational databases (PostgreSQL / MySQL) guarantee **ACID** transactions and excel at structured relationships via **Joins** and **B-Tree Indexes**. Mastering `EXPLAIN ANALYZE`, composite index order, and row locking prevents production bottlenecks and race conditions.

---

## Part 1: Theory & Architecture

### 1. B-Tree Indexes & Leftmost Prefix Rule
- A **B-Tree index** keeps sorted keys pointing to table rows, turning an $O(N)$ Sequential Scan into an $O(\log N)$ Index Scan.
- **Leftmost Prefix Rule:** An index on `(user_id, created_at)` speeds up queries filtering by `user_id` alone OR `(user_id, created_at)`—but **not** `created_at` alone.
- **Tradeoff:** Indexes speed up `SELECT`, `WHERE`, and `ORDER BY`, but slow down writes (`INSERT`/`UPDATE`/`DELETE`) because every index must also be updated.

### 2. ACID & Concurrency Control
- **Atomicity, Consistency, Isolation, Durability** (backed by Write-Ahead Logging / WAL).
- **Pessimistic Locking (`SELECT ... FOR UPDATE`):** Locks selected rows until `COMMIT`—essential for bank transfers or booking the last appointment slot.
- **Optimistic Locking:** Uses a `version` column (`UPDATE ... SET version = version + 1 WHERE id = $1 AND version = $2`)—great when conflicts are rare.

---

## Part 2: Practical Coding & Implementation

### Atomic Slot Booking Transaction + Composite Index (PostgreSQL + TypeScript)

```sql
-- 1. Composite Index for fast user order history (Leftmost Prefix: user_id first)
CREATE INDEX idx_orders_user_created ON orders (user_id, created_at DESC);

-- 2. Inspect query plan
EXPLAIN ANALYZE
SELECT id, total FROM orders WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;
```

```typescript
import { Pool } from "pg";
const pool = new Pool({ max: 20 });

// Safe transactional transfer / booking using SELECT ... FOR UPDATE
export async function bookSlotSafely(slotId: number, patientId: number) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rows } = await client.query(
      "SELECT id, is_booked FROM slots WHERE id = $1 FOR UPDATE",
      [slotId]
    );
    if (!rows[0] || rows[0].is_booked) {
      throw new Error("Slot unavailable");
    }

    await client.query(
      "UPDATE slots SET is_booked = true, patient_id = $1 WHERE id = $2",
      [patientId, slotId]
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why does `WHERE LOWER(email) = 'a@b.com'` ignore a normal index on `email`?**
> Wrapping an indexed column in a function prevents the B-Tree from using the raw sorted values. Fix it with an **expression index** (`CREATE INDEX ON users (LOWER(email))`) or store normalized lowercase emails.

**Q2. What is the difference between `WHERE` and `HAVING`?**
> `WHERE` filters individual rows *before* grouping (`GROUP BY`); `HAVING` filters aggregated groups *after* `GROUP BY`.

<details>
<summary>Quick Quiz 1: Which SQL command shows whether a query uses a Sequential Scan or an Index Scan?</summary>
<code>EXPLAIN ANALYZE</code>.
</details>

<details>
<summary>Quick Quiz 2: Which SQL clause locks selected rows inside a transaction to prevent double booking?</summary>
<code>SELECT ... FOR UPDATE</code>.
</details>
