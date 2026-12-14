# CMS editor, content boundaries, and media library

## CMS content boundary

The CMS is deliberately limited to repeatable, publishable records: **programmes, events, and stories/news**. Opportunities and operational submissions (community registrations, mentorship applications/requests, session registrations and enquiries) use their own dedicated workflows.

The CMS does not manage website pages or fixed website copy. The homepage, About page, organizational history, mission, vision, navigation, page layouts, footer and other permanent text are authored in `apps/website/src`. Changes to those areas must be made in the website source and reviewed like normal code. There is no generic page builder or editable homepage-copy settings screen. The organization settings API and admin screen are restricted to operational controls (currently the volunteer-interest submissions toggle); organization name, contact copy, footer wording, SEO text and other public-facing text are not editable there.

The shared content schema and API accept only the supported repeatable content types. Public content is validated and rendered through controlled components; arbitrary unsafe HTML is not rendered.

## Rich text and publishing

The admin uses Tiptap and stores editorial bodies as structured JSON. Draft and published states are supported. Staff should review content before publishing. Public endpoints expose published records only. Image nodes must reference managed public media and include meaningful alt text.

Published stories and programmes are read from the Worker API at runtime. The stories and programmes indexes request the latest published records, and a shared `/content?type=story|program&slug=...` route loads each item by slug. Publishing, editing, unpublishing or archiving an item therefore takes effect without a website rebuild. The Worker only returns published records on public routes, so unpublished and archived items stop resolving immediately. Public event listings continue to use the documented Worker API delivery path.

## Authentication and authorization

The Worker requires two checks for every protected admin API route: a valid Cloudflare Access JWT and an active `staff_users` record in D1. Owners can manage staff; administrators can manage all operational modules; content editors are restricted server-side to content and media routes and cannot delete media. The JWT signature, issuer and audience are verified against Access JWKS. Access policies remain the outer identity gate; the D1 record is the application-level authorization gate. Configure `ADMIN_BOOTSTRAP_EMAILS` as a comma-separated list of trusted initial owner email addresses. On their first authenticated request, those identities are provisioned as active owners. Keep this variable tightly controlled; existing owner records remain active if bootstrap entries are later removed. Owners can list, add, assign roles to and deactivate staff through `/api/v1/admin/staff`; owner records cannot be modified through that endpoint. Apply migrations `0011_staff_users.sql` and `0012_staff_editor_role.sql` before deploying this API version. An Access-authenticated identity without an active staff record is denied.

Protect the entire admin hostname and the API hostname with Cloudflare Access applications and explicit staff policies. Protecting only the API leaves the admin UI publicly reachable. Configure the API's `ALLOWED_ORIGINS` as an explicit comma-separated CORS allowlist; never use a wildcard origin with credentialed admin requests.

Configure `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD` and `ALLOWED_ORIGINS` in `apps/api/wrangler.jsonc`. Use the ignored `apps/api/.env` for local development overrides. Do not commit credentials.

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

The apply command is interactive; review the pending migration list before confirming. The current staff authorization requires migrations `0011_staff_users.sql` and `0012_staff_editor_role.sql`. After deployment, verify `/api/ready`. Configure `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` and `RATE_LIMIT_SECRET` as Worker secrets, never as committed vars. Live Cloudflare resources and browser workflows must be verified before launch.
