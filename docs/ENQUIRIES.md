# Enquiries — public form and admin inbox

The public contact form is connected to the Worker API. A successful submission is validated and stored in D1 for the Get Connected team to review in the protected admin inbox.

## Public website

- Fields: name, email, subject and message are required; phone is optional.
- The form includes a required consent checkbox and a privacy notice link.
- Submissions are sent to `POST /api/v1/enquiries` using `PUBLIC_API_BASE_URL`.
- The API validates the payload, applies honeypot handling and D1-backed rate limiting, optionally verifies Cloudflare Turnstile when a secret is configured, and stores the enquiry in D1. Rate-limit identifiers use HMAC-SHA256 keyed with the Worker `RATE_LIMIT_SECRET`; raw IP addresses are not stored.
- A successful response means the record was stored; it does not mean an email was sent or that a staff member has replied.
- The public form must display a clear error if the API is unavailable or rejects the submission. It must never claim success before receiving a successful API response.

## Admin inbox

- List: `GET /api/v1/admin/enquiries?status=new&limit=25&offset=0`.
- Update: `PATCH /api/v1/admin/enquiries/:id` with status and optional internal note.
- Delete: `DELETE /api/v1/admin/enquiries/:id` permanently removes the selected enquiry from D1.
- The admin inbox supports status management, private internal notes, search and reply handoff through the visitor's email application.
- Admin endpoints require a valid application session and an active D1 staff record. Owner, administrator and content-editor permissions are enforced by the Worker.

## Deployment and privacy

- Set `PUBLIC_API_BASE_URL` for the website build.
- Include the exact public website origin in the Worker `ALLOWED_ORIGINS` allowlist.
- If Turnstile is enabled, configure the public site key and Worker secret together.
- Automated email delivery is not configured. Replies are initiated by staff using their email application.
- The privacy notice, retention period and deletion process still require organizational approval. Do not treat API persistence as approval to retain personal data indefinitely.
- Keep message bodies and personal contact details out of logs.
