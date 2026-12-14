# Production smoke tests

Run these checks after each production deployment and after any change to the public API, CMS or website routing. The script uses Node's built-in `fetch`; it adds no runtime dependency and does not submit any public forms or modify production data.

## Run

Use the actual deployed API and public website URLs:

```bash
API_BASE_URL="https://api.example.org" \
SITE_BASE_URL="https://www.example.org" \
node scripts/smoke-test-production.mjs
```

For local development only, set `ALLOW_INSECURE_LOCAL=1` and use local HTTP URLs. Optional `SMOKE_TIMEOUT_MS` changes the per-request timeout (default 12 seconds).

## What it checks

- API liveness and readiness. Readiness verifies the D1 schema/staff table, an active owner with a password (or bootstrap readiness before setup), R2 binding access, R2 signing credentials, the rate-limit secret and HTTPS CORS origins.
- Public published stories, programmes and events API responses.
- Public opportunities API response.
- Public website HTML routes: home, programmes, stories, events, opportunities, contact and privacy.

The script exits non-zero if any request fails or if the API readiness endpoint reports an incomplete deployment. A zero exit code is a useful deployment smoke test, not a production certification.

## Manual checks still required

The automated script deliberately does not create records, upload files or exercise authenticated browser sessions. Complete these checks with an authorized staff account and test submissions before launch:

1. Complete first-owner setup, sign in with email and password, and verify an incorrect password, an uninvited email and a disabled staff account cannot use admin APIs.
2. Create an invitation, accept it once, confirm a reused/expired invitation is rejected, and verify owner, administrator and editor permission boundaries, including editor denial for operational records and media deletion.
3. Create a draft story, publish it, open its public detail page, unpublish it and verify it is no longer publicly available.
4. Upload a test image to R2, verify metadata and alt text, preview it, check public/private access, and delete it after confirming references.
5. Submit test contact, community and mentorship forms; verify records appear in the correct admin inbox/list and can be processed or deleted by an authorized staff member.
6. Test the public site and admin at narrow mobile widths (320, 360, 390 and 430 CSS pixels), including navigation, form validation, content editor, media picker and install/offline behavior.
7. Verify session cookies are Secure and HttpOnly, logout revokes the session, cross-origin requests from unapproved origins are rejected, and browser console/network errors, keyboard navigation, visible focus, form labels, contrast and touch target sizes.

Do not use real personal information in test submissions. Remove test records and media according to the approved retention process.
