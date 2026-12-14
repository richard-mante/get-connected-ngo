# Implementation Status

## Implemented in the repository

- Application-managed email/password authentication: PBKDF2-SHA-256 password hashes, seven-day opaque D1-backed sessions in Secure HttpOnly cookies, first-owner setup, sign-in rate limiting, session revocation on account disable/password reset, and server-enforced owner/administrator/editor authorization.
- Simple owner-managed staff accounts: owner creates an account with email, temporary password and role; re-entering an existing email resets its password and revokes active sessions. No invitation links or email provider are required.
- Baseline security headers on the admin app, Worker JSON/preflight/media responses and Cloudflare Pages public-site responses.
- Worker liveness and readiness endpoints: \`/api/health\` checks process availability; \`/api/ready\` verifies D1 migration availability, an active owner with a password, R2 binding access, bootstrap configuration (until initial setup), R2 signing credentials, the 32-byte \`RATE_LIMIT_SECRET\` and the HTTPS API CORS allowlist. R2 bucket CORS still requires a real browser upload test.
- A dependency-free production smoke-test script checks API liveness/readiness, public CMS/opportunity endpoints and key public website routes; authenticated browser workflows and real R2 upload remain manual checks.

- pnpm/Turborepo monorepo with Astro public site, Next.js admin, Cloudflare Worker API, shared Zod contracts, and D1/Drizzle schema/migrations.
- Static Astro public website with authored organizational pages, six curated programme focus areas, past-event archive, SEO metadata, canonical URLs, sitemap and robots endpoints.
- Runtime CMS story and programme delivery through the public Worker API. Indexes and detail pages load current published records without requiring a website rebuild; unpublishing and archiving immediately remove public access.
- Public Events page loads upcoming published events from the Worker API at runtime, formats dates in Africa/Accra, excludes mentorship sessions from the general event list, and validates external registration URLs.
- API-backed opportunity, mentorship and community experiences, including public mentor applications, mentee requests, community registrations and mentorship-session registrations.
- Mentorship session registration validates published session state and start time, rejects closed sessions and duplicate email registrations, and applies D1-backed rate limiting.
- Admin CMS for repeatable programme, event and story/news records only; media library, organization settings, enquiry inbox with status/note management and permanent deletion, and protected registration management endpoints. Generic CMS pages and homepage-copy editing are not supported. Organization settings are restricted to operational controls; public contact copy, footer wording and SEO text are not editable there. Fixed website copy and page structure remain code-managed.
- R2 media workflow with S3 Signature Version 4 presigned PUT URLs, authenticated signing endpoint, direct browser-to-R2 upload, verified completion into D1, visibility metadata, preview and reference-aware deletion. Browser upload CORS must be configured on the bucket.
- Email/password session validation for every protected admin API route, exact-origin CORS and a dedicated admin-origin allowlist for Origin checks on authenticated mutations.
- Public forms include client-side validation and consent. Server-side endpoints include schema validation and honeypot handling; D1 rate limits use HMAC-SHA256 identifiers derived from network metadata and keyed with the private Worker \`RATE_LIMIT_SECRET\`.
- Automated email confirmations are not configured. Community and mentorship submission feedback explicitly avoids claiming that an email was sent when delivery is unavailable.
- CI workflow runs workspace checks, lint/static checks and builds on pushes and pull requests targeting main.
- Product scope and release acceptance checklist documented in [LAUNCH_SCOPE.md](./LAUNCH_SCOPE.md). Sponsorships, online donations and fundraising/payment processing are excluded.

## Not yet end-to-end / launch blockers

- No verified successful install, type-check, lint or build yet. Recent Actions runs have failed before useful job steps/logs were available; treat CI as unverified until a complete job runs.
- The repository has not been built in this working environment. GitHub Actions runner provisioning has prevented a reliable code-level result.
- Cloudflare D1 and R2 resources are not fully provisioned/verified; Wrangler configuration still requires real account, database and bucket values.
- The public site's Cloudflare Pages project name and the Next.js admin hosting target still need to be confirmed/configured; the repository does not currently provide an admin deployment script.
- An encrypted D1 + R2 backup script and restore runbook are now in the repository; the independent destination, schedule, retention policy and full restore drill remain outstanding.
- Production \`ALLOWED_ORIGINS\`, \`ADMIN_ORIGINS\`, bootstrap allowlist and secrets must be configured; password sign-in, role boundaries, password reset and session revocation must be tested against production resources.
- D1 migrations must be applied in order through \`0014_remove_staff_invites.sql\` against the real database. Configure R2 bucket CORS and test upload, metadata completion, preview and deletion against live Cloudflare resources.
- Production website builds now require a valid HTTPS \`PUBLIC_API_BASE_URL\`; configure the Worker API URL and allowlist the exact website origin in Worker CORS.
- Production admin builds now require a valid HTTPS \`NEXT_PUBLIC_API_BASE_URL\` for the deployed Worker API.
- Automated confirmation and programme-update email delivery is not implemented; provider, sender domain and official recipient details need confirmation.
- Automated enquiry/community/mentorship email delivery remains unconfigured pending provider, sender-domain and official recipient confirmation. Public enquiry submissions themselves are stored in D1 and appear in the admin inbox.
- The privacy notice and retention wording require organizational approval. The retention/deletion policy must be agreed and implemented consistently.
- Full SEO/structured-data review, accessibility audit, formal security review, backup restore drill, execution of the production smoke test against live URLs and authenticated browser/device tests remain outstanding. Baseline security headers and server-enforced staff roles are implemented.
- Approved official content, imagery, contact details, domain and staff access list must be confirmed before launch.

## Environment and deployment setup

- Configure Worker variables: \`ALLOWED_ORIGINS\`, \`ADMIN_ORIGINS\`, \`ADMIN_BOOTSTRAP_EMAILS\`, \`R2_ACCOUNT_ID\` and \`R2_BUCKET_NAME\`.
- Configure \`ADMIN_BOOTSTRAP_TOKEN\` (until owner setup), \`R2_ACCESS_KEY_ID\`, \`R2_SECRET_ACCESS_KEY\` and \`RATE_LIMIT_SECRET\` as Worker secrets, never committed source values.
- Create the D1 database and R2 bucket; replace placeholders and verify identifiers.
- Configure \`NEXT_PUBLIC_API_BASE_URL\` for the admin build.
- Configure \`PUBLIC_API_BASE_URL\` for runtime CMS content, events and public form requests. The static sitemap is refreshed on the next website build; the public stories/programmes indexes expose newly published content immediately in the meantime.
- Apply migrations through \`0014_remove_staff_invites.sql\`, deploy the API, build/deploy the website, complete \`/setup\`, remove the bootstrap secret after owner setup, then test sign-in and staff workflows against production resources.

## Honest readiness

The repository contains a hybrid static-public-site and API-backed platform. Fixed website copy is code-managed; CMS publishing is limited to repeatable programmes, events and stories, alongside dedicated opportunity and registration workflows. It is not launch-verified. CI/build execution, Cloudflare resources, email delivery, privacy approval, backup/restore and production smoke tests remain outstanding.
