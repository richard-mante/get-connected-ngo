# CMS editor, content boundaries, and media library

## CMS content boundary

The CMS is deliberately limited to repeatable, publishable records: **programmes, events, and stories/news**. Opportunities and operational submissions (community registrations, mentorship applications/requests, session registrations and enquiries) use their own dedicated workflows.

The CMS does not manage website pages or fixed website copy. The homepage, About page, organizational history, mission, vision, navigation, page layouts, footer and other permanent text are authored in `apps/website/src`. Changes to those areas must be made in the website source and reviewed like normal code. There is no generic page builder or editable homepage-copy settings screen. The organization settings API and admin screen are restricted to operational controls (currently the volunteer-interest submissions toggle); organization name, contact copy, footer wording, SEO text and other public-facing text are not editable there.

The shared content schema and API accept only the supported repeatable content types. Public content is validated and rendered through controlled components; arbitrary unsafe HTML is not rendered.

## Rich text and publishing

The admin uses Tiptap and stores editorial bodies as structured JSON. Draft and published states are supported. Staff should review content before publishing. Public endpoints expose published records only. Image nodes must reference managed public media and include meaningful alt text.

Published stories and programmes are read from the Worker API at runtime. The stories and programmes indexes request the latest published records, and a shared `/content?type=story|program&slug=...` route loads each item by slug. Publishing, editing, unpublishing or archiving an item therefore takes effect without a website rebuild. The Worker only returns published records on public routes, so unpublished and archived items stop resolving immediately. Public event listings continue to use the documented Worker API delivery path.

## Authentication and authorization

The admin uses application-managed email/password authentication. Host the admin and API on the same registrable domain (for example, `admin.example.org` and `api.example.org`) so browser cookie policies do not treat the API session as a blocked third-party cookie. Staff sign in at `/login`; the Worker verifies passwords using PBKDF2-SHA-256 with a unique random salt and stores only the derived password hash. Successful sign-in creates a random, opaque, seven-day session token. Only its SHA-256 hash is stored in D1; the browser receives the token in a Secure, HttpOnly, SameSite=None cookie. Every protected API request validates the session against D1 and checks the current staff status and role. Disabling a staff account revokes its sessions. The API also enforces an explicit Origin allowlist on authenticated mutations to mitigate cross-site request forgery, and sign-in attempts are rate-limited per email/IP pair.

The first owner account is created once through the admin `/setup` page. Configure `ADMIN_BOOTSTRAP_EMAILS` with the exact initial owner email and set the `ADMIN_BOOTSTRAP_TOKEN` Worker secret to a high-entropy value. The owner enters both values with a new password of at least 12 characters. The endpoint refuses to replace an already configured owner password. After setup, remove the `ADMIN_BOOTSTRAP_TOKEN` secret; readiness remains healthy once an active owner with a password exists.

Owners invite administrators and content editors from **Staff access**. The API generates a random one-time invitation token, stores only its hash, and expires it after seven days. The owner copies the invitation URL and sends it to the staff member through a trusted channel. The staff member sets their own password at `/invite`. Reissuing an invitation for an existing non-owner staff account acts as a password reset and revokes its previous sessions when accepted. If the owner loses access, temporarily set a new high-entropy `ADMIN_BOOTSTRAP_TOKEN` secret and use `/setup` with the same allowlisted owner email to reset the owner password; remove the secret again after recovery. Automated email delivery is not configured. Existing Owner, Administrator and Content Editor authorization remains enforced by the Worker, not merely by hiding navigation items in the browser.

Apply migrations `0011_staff_users.sql`, `0012_staff_editor_role.sql` and `0013_email_password_auth.sql` before deploying this API version. Configure `ALLOWED_ORIGINS` as an exact comma-separated list of browser origins allowed to call the API, and `ADMIN_ORIGINS` as the narrower exact list containing only trusted admin origins. The Worker enforces `ADMIN_ORIGINS` for all authentication and protected mutations; public website origins must not be included in that list. Do not use wildcard origins with credentialed requests. Cloudflare Access is no longer required for application authentication; it may be added as an extra infrastructure-level restriction, but it must not replace the Worker session checks.

Set `ADMIN_BOOTSTRAP_EMAILS` in `apps/api/wrangler.jsonc` and configure `ADMIN_BOOTSTRAP_TOKEN`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` and `RATE_LIMIT_SECRET` as Worker secrets. Use the ignored `apps/api/.env` for local development overrides. Never commit credentials.

## Media storage

Media uploads use a two-step direct-to-R2 flow with S3-compatible Signature Version 4 presigned PUT URLs. The authenticated Worker validates filename, MIME type, visibility, alt text and the 20 MB size limit, then signs a URL for a server-generated opaque object key and exact `Content-Type`. The browser uploads directly to R2; it never receives the S3 access key or secret. A separate authenticated completion request verifies the object and writes metadata to D1.

Public assets must be explicitly marked public; private assets are delivered through an authenticated Worker route. Public image uploads require alt text. The media library supports listing, upload, editing alt text/captions/visibility, preview and deletion. Changing a referenced asset to private and deleting it are both blocked while any CMS body or metadata references it; homepage-selected images are protected as well. Presigned URLs are bearer tokens and expire after five minutes; do not share them.

### R2 bucket CORS

Configure the R2 bucket CORS policy to allow the exact admin and local development origins, `PUT`, and the `Content-Type` request header. The signed `Content-Type` must exactly match the browser request.

## Database migrations and validation

Apply numbered D1 migrations in order. From the repository root, first inspect pending migrations, take a fresh encrypted backup, then apply the migrations remotely:

```bash
pnpm --filter @get-connected/api exec wrangler d1 migrations list get-connected --remote
bash scripts/backup-cloudflare.sh
pnpm --filter @get-connected/api exec wrangler d1 migrations apply get-connected --remote
```

The apply command is interactive; review the pending migration list before confirming. The current staff authorization requires migrations `0011_staff_users.sql`, `0012_staff_editor_role.sql` and `0013_email_password_auth.sql`. After deployment, verify `/api/ready`. Configure `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` and `RATE_LIMIT_SECRET` as Worker secrets, never as committed vars. Live Cloudflare resources and browser workflows must be verified before launch.
