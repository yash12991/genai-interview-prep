# Auth, JWT, OAuth2 and Web Security

![Authentication, JWT, OAuth2 & Web Security](./auth-security-diagram.svg)

> [!IMPORTANT]
> **Core Idea:** Hash passwords with **Argon2id / bcrypt**, issue **short-lived JWT access tokens + rotating `HttpOnly` refresh tokens**, use **OAuth 2.0 Authorization Code + PKCE** for third-party login, and defend against **XSS, CSRF, and SQLi**.

---

## Part 1: Theory & Architecture

### 1. Sessions vs JWT
- **Stateful Sessions:** Server stores `session_id → user` in Redis; browser sends `HttpOnly` cookie. Instant revocation, 1 fast Redis lookup per request.
- **Stateless JWT:** Signed `header.payload.signature`. No DB lookup to verify, *but* hard to revoke before expiry—so keep access tokens short-lived (15 min) and store refresh tokens in Redis/DB.

### 2. Web Security Essentials

| Threat | How It Happens | Defense |
| --- | --- | --- |
| **XSS** | Attacker injects `<script>` into rendered HTML | Escape output, Content Security Policy (CSP), `HttpOnly` cookies |
| **CSRF** | Malicious site submits a form using victim's cookies | `SameSite=Lax/Strict` cookies + CSRF token |
| **SQL Injection** | String-concatenated SQL (`' OR 1=1 --`) | Parameterized queries / prepared statements |
| **CORS Misconfig** | `Access-Control-Allow-Origin: *` with credentials | Strict origin allowlist |

---

## Part 2: Practical Coding & Implementation

### JWT Auth Middleware + `HttpOnly` Cookie Helper (Express + TypeScript)

```typescript
import jwt from "jsonwebtoken";
import { NextFunction, Request, Response } from "express";

const JWT_SECRET = process.env.JWT_SECRET!; // Never hardcode secrets!

interface JwtPayload {
  sub: string;
  role: "user" | "admin";
}

export function issueAuthCookies(res: Response, user: { id: string; role: "user" | "admin" }) {
  const accessToken = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: "15m",
  });

  res.cookie("access_token", accessToken, {
    httpOnly: true, // Blocks document.cookie access (XSS protection)
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // CSRF protection
    maxAge: 15 * 60 * 1000,
  });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Missing token" });

  try {
    (req as Request & { user?: JwtPayload }).user = jwt.verify(token, JWT_SECRET) as JwtPayload;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}
```

---

## Part 3: Interview Q&As & Self-Check Quiz

**Q1. Where should you store JWTs in a browser app: `localStorage` or `HttpOnly` cookies?**
> **`HttpOnly` cookies** paired with `Secure` and `SameSite=Lax`. Anything in `localStorage` can be stolen by any third-party script or XSS vulnerability.

**Q2. What is the difference between OAuth 2.0 and OpenID Connect (OIDC)?**
> **OAuth 2.0** is for *authorization* (granting an app permission to access resources via an access token). **OIDC** is an *authentication* layer on top of OAuth 2.0 that returns an **ID Token** proving who the user is.

<details>
<summary>Quick Quiz 1: Is a standard JWT payload encrypted or just Base64Url-encoded?</summary>
Just Base64Url-encoded (signed for integrity, not encrypted—anyone can decode and read the payload).
</details>

<details>
<summary>Quick Quiz 2: Which cookie flags protect against XSS theft and CSRF respectively?</summary>
<code>HttpOnly</code> protects against XSS; <code>SameSite=Lax/Strict</code> helps protect against CSRF.
</details>
