# Message Queues, Microservices and Rate Limiters

![Message Queues, Microservices & Resilience Patterns](./queues-microservices-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Use **Message Queues** (Kafka, RabbitMQ, BullMQ) to decouple slow work from HTTP requests and absorb traffic spikes. Protect distributed services with **Idempotency**, **Dead-Letter Queues (DLQs)**, **Circuit Breakers**, and **Exponential Backoff + Jitter**.

---

## Part 1: Theory & Architecture

### 1. Why Message Queues?
- **Async Offloading:** API returns `202 Accepted` immediately while workers send emails, transcode videos, or run AI embeddings.
- **Load Leveling:** Queue absorbs sudden traffic bursts without crashing downstream databases.
- **Dead-Letter Queue (DLQ):** Captures poison messages that fail after $N$ retries for inspection/replay.

### 2. Kafka vs RabbitMQ / SQS
- **Kafka:** Distributed append-only log; consumers track offsets and can **replay** historical events; huge throughput.
- **RabbitMQ / SQS / BullMQ:** Traditional job/task queue; messages are deleted once acknowledged (`ack`).

### 3. Circuit Breaker Pattern
Prevents cascading failures when a downstream service is down:
- **Closed:** Requests flow normally.
- **Open:** Failure threshold exceeded → requests fail fast immediately (or return fallback) without calling the broken service.
- **Half-Open:** After a cooldown, lets a few probe requests through to test recovery.

---

## Part 2: Practical Coding & Implementation

### Minimal Circuit Breaker + Exponential Backoff with Jitter (TypeScript)

```typescript
class CircuitBreaker {
  private failures = 0;
  private state: "CLOSED" | "OPEN" | "HALF_OPEN" = "CLOSED";
  private nextAttemptAt = 0;

  constructor(private threshold = 5, private cooldownMs = 10_000) {}

  async exec<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === "OPEN") {
      if (Date.now() < this.nextAttemptAt) {
        throw new Error("CircuitBreaker OPEN: failing fast");
      }
      this.state = "HALF_OPEN";
    }

    try {
      const result = await fn();
      this.failures = 0;
      this.state = "CLOSED";
      return result;
    } catch (err) {
      this.failures += 1;
      if (this.failures >= this.threshold) {
        this.state = "OPEN";
        this.nextAttemptAt = Date.now() + this.cooldownMs;
      }
      throw err;
    }
  }
}

export async function retryWithJitter<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === maxRetries) throw err;
      const baseDelay = 200 * 2 ** attempt;
      const jitter = Math.random() * 100;
      await new Promise((r) => setTimeout(r, baseDelay + jitter));
    }
  }
  throw new Error("Unreachable");
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Why add "jitter" to exponential backoff?**
> Without jitter, thousands of clients that failed at the same second will retry at the exact same intervals (`1s, 2s, 4s`), causing synchronized **thundering herd** spikes.

**Q2. How do you achieve effectively "Exactly-Once" processing in an At-Least-Once queue?**
> Make the consumer **idempotent**—store processed `event_id`s in Redis/DB (or use unique constraints) so duplicate deliveries have zero side effect.

<details>
<summary>Quick Quiz 1: Where do messages go after exceeding max retry attempts in a queue?</summary>
The Dead-Letter Queue (DLQ).
</details>

<details>
<summary>Quick Quiz 2: What are the three states of a Circuit Breaker?</summary>
<code>CLOSED</code>, <code>OPEN</code>, and <code>HALF_OPEN</code>.
</details>
