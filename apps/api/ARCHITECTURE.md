# API architecture

The Worker is the HTTP composition root. Keep the architecture intentionally small: no framework and no generic abstraction layer.

```
src/
  index.ts                 Worker entry, middleware and feature dispatch
  core/
    access.ts              D1-backed application session and role authorization
    password.ts            PBKDF2 password hashing, token digests and HMAC helpers
    env.ts                 Cloudflare binding contract
    http.ts                HTTP response helpers
  features/
    content/
      route.ts              URL/method mapping and HTTP responses
      service.ts            validation and content use cases
      repository.ts         D1 persistence
    opportunities/
      route.ts              public directory and protected admin endpoints
      service.ts            opportunity validation and publishing rules
      repository.ts         D1 persistence and deadline status
    community-registrations/
      route.ts              public signup and protected administration
      service.ts            shared-schema validation
      repository.ts         D1 persistence, review status and deletion
    media/
      route.ts              media HTTP workflow and R2/D1 operations
```

## Request flow
HTTP request → Worker entry → feature route → service/use case → repository → D1/R2.

- **Routes** understand HTTP and translate requests/responses.
- **Services** enforce application rules and validate Tiptap documents.
- **Repositories** own SQL and persistence details.
- **Core** contains shared runtime contracts, authentication, and HTTP helpers.
- Shared Zod schemas remain in `packages/shared` so admin and API use the same input shape.

Keep it pragmatic: add a layer only when it has a clear responsibility. Avoid controllers plus handlers plus use-cases plus managers that simply forward calls. Cloudflare bindings are injected through the `Env` interface; no global database client.

## Monorepo
- `apps/website`: Astro public experience
- `apps/admin`: Next.js CMS/admin
- `apps/api`: Cloudflare Worker API
- `packages/shared`: shared validation/contracts
- `packages/database`: Drizzle schema and D1 migrations

## Runtime and security
The API uses email/password authentication with PBKDF2-SHA-256 password hashes and opaque D1-backed sessions. Session cookies are Secure, HttpOnly and SameSite=None; protected mutations enforce a dedicated admin Origin allowlist, and protected-route CORS is restricted to those admin origins. D1 is the source of staff identities, roles, sessions and content metadata; R2 stores file bytes. Public routes expose only published content and explicitly public media. Every admin endpoint must validate the current D1 session and staff role.
- Community registration is separate from general enquiries. It normalizes email addresses, records consent, rate-limits public submissions, supports optional Turnstile, and exposes personal records only through session-protected admin routes.
- Mentorship intake stores mentor applications and mentee requests separately from general enquiries. Public submissions are rate-limited and personal records are only available through Access-protected admin routes.
- Mentorship session registration is accepted only for published event content explicitly categorized as a mentorship session. Session attendees are managed through protected admin routes. Event start and end times are stored as timezone-explicit UTC timestamps; the CMS labels entry as Ghana time (GMT), and the public site displays times in Africa/Accra.

This structure is deliberately a minimal clean architecture, not a framework-heavy enterprise design.