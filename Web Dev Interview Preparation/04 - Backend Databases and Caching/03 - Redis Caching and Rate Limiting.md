# Redis, Caching and Rate Limiting

![Redis, Caching Strategies & Rate Limiting](./redis-caching-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** **Redis** is an in-memory data store powering sub-millisecond **Cache-Aside** reads, **distributed sessions**, **Sorted Set leaderboards**, and atomic **Rate Limiting**. Always set **TTLs** and guard against **Cache Stampedes**.

---

## Part 1: Theory & Architecture

### 1. Caching Strategies
- **Cache-Aside (Lazy Loading):** App checks Redis → on miss, queries DB → writes to Redis with TTL. Only requested data is cached.
- **Write-Through:** App writes to cache and DB synchronously together (keeps cache fresh, adds write latency).
- **Cache Invalidation:** On DB updates, **delete** (`DEL`) the cache key rather than updating it concurrently to avoid stale race conditions.

### 2. Cache Failure Modes
- **Cache Stampede (Thundering Herd):** A popular key expires and thousands of concurrent requests hit the DB simultaneously. *Fix:* Jittered TTLs + singleflight/mutex lock.
- **Cache Penetration:** Queries for non-existent IDs miss cache every time. *Fix:* Cache `null` sentinel values with a short TTL.

---

## Part 2: Practical Coding & Implementation

### Cache-Aside + Sliding Window Rate Limiter in Redis (TypeScript)

```typescript
import Redis from "ioredis";
const redis = new Redis(process.env.REDIS_URL!);

// 1. Cache-Aside Helper
export async function getOrSetCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const cached = await redis.get(key);
  if (cached !== null) {
    return JSON.parse(cached) as T;
  }
  const fresh = await fetcher();
  await redis.set(key, JSON.stringify(fresh), "EX", ttlSeconds);
  return fresh;
}

// 2. Sliding-Window Rate Limiter using Redis Sorted Set (ZSET)
export async function isRateLimited(
  userId: string,
  limit = 60,
  windowMs = 60_000
): Promise<boolean> {
  const key = `rl:${userId}`;
  const now = Date.now();
  const windowStart = now - windowMs;

  const pipeline = redis.multi();
  pipeline.zremrangebyscore(key, 0, windowStart); // Evict old timestamps
  pipeline.zadd(key, now, `${now}-${Math.random()}`); // Add current request
  pipeline.zcard(key); // Count requests in window
  pipeline.pexpire(key, windowMs); // Auto-cleanup

  const results = await pipeline.exec();
  const count = (results?.[2]?.[1] as number) ?? 0;
  return count > limit;
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. What is a Cache Stampede and how do you prevent it?**
> When a hot cached key expires and hundreds/thousands of requests miss simultaneously and overwhelm the database. Prevent it with **jittered TTLs**, **request coalescing (singleflight)**, or **background refresh** before expiry.

**Q2. Why use a Redis Sorted Set (`ZSET`) or Lua script for Rate Limiting?**
> A `ZSET` tracks exact request timestamps for a true **Sliding Window** (avoiding the 2× boundary burst of fixed-window counters), and a **Lua script** executes atomically on Redis without race conditions across multiple API servers.

<details>
<summary>Quick Quiz 1: Which Redis eviction policy removes the least recently used keys when memory is full?</summary>
<code>allkeys-lru</code> (Least Recently Used).
</details>

<details>
<summary>Quick Quiz 2: On a database update, is it safer to update the cache value or delete the cache key?</summary>
Delete (<code>DEL</code>) the cache key so concurrent updates cannot leave stale data in Redis.
</details>
