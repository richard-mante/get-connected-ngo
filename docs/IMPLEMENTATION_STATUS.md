# Implementation Status

## Implemented in the repository
- pnpm/Turborepo monorepo with Astro public site, Next.js admin, Cloudflare Worker API, shared Zod contracts, and D1/Drizzle schema/migrations.
- Public Astro homepage and server-rendered story list/detail pages connected to published content endpoints.
- Safe Tiptap JSON rendering with escaped text and constrained links/media.
- Admin content editor with stories, programs, events, and pages; searchable/type/status-filtered content library; Tiptap rich text; structured program objectives and event date/time/location/registration fields; draft save and publish. A separate Website content editor manages existing homepage section copy and featured public media without creating pages.
- R2 media library workflow with S3 Signature Version 4 presigned PUT URLs: authenticated signing endpoint, direct browser-to-R2 upload, verified completion into D1, private/public visibility, metadata editing, private preview, and reference-aware deletion. R2 S3 credentials stay server-side; browser upload CORS must be configured on the bucket.
- Worker API with health route, published-content reads, Access-protected admin content/media routes, D1 persistence, R2 storage, and minimal feature-oriented Clean Architecture.
- Public contact form on the contact page and homepage, D1/API submission, protected admin inbox with message selection, status/internal-note updates, search/filter and pagination, and reply-by-email handoff are implemented in source.
- Lightweight volunteer-interest form is available only when the organization enables recruitment in settings; submissions enter the protected enquiries inbox with volunteer details and follow-up status.
- Program and event listing/detail routes on the public website; published content is fetched from the API, and event date/location details are rendered.
- CMS-managed public pages can be published at their own slug (for example, an approved `about` page); contact and get-involved pages are present.
- Sitemap and robots.txt endpoints, canonical URLs, Open Graph metadata, and a privacy-notice draft are present. The privacy wording requires organization review.
- Organization settings editor and protected D1 API for approved organization name, contact channels, social URLs, footer text, default SEO metadata, and structured homepage content; public SEO defaults, contact page, and homepage content use these settings.
- D1 migrations added for organization settings, structured content metadata, and enquiry rate-limit storage.
- Enquiry endpoint includes honeypot, server-side Turnstile verification (fails closed in production if the secret is absent), and D1-backed hashed-client rate limiting. Production sitekey/secret still require Cloudflare configuration.
- GitHub Actions checks for workspace checks, static checks, and builds; workflow is configured for both main and development branches.
- Product scope and release acceptance checklist documented in [LAUNCH_SCOPE.md](./LAUNCH_SCOPE.md). Sponsorships are explicitly excluded from this release.

## Not yet end-to-end / launch blockers
- No verified successful install, type-check, lint, or build yet. Recent Actions runs continue to fail very quickly with no job logs/steps available; this has not provided a code-level pass or actionable compiler output. Treat CI as unverified until a complete job runs.
- The repository cannot be built in this working environment because outbound GitHub access is unavailable. Run the workflow again once runners are available and fix any actual code failures it reports.
- Cloudflare D1 and R2 resources are not provisioned; `wrangler.jsonc` files still contain placeholder team/audience/admin/database/account values. R2 signing credentials and other Worker configuration values are declared under `vars` in `wrangler.jsonc` as requested; Wrangler vars are plaintext, so real credential values must never be committed.
- Cloudflare Access applications, allowed origins, admin access, and production environment variables must be configured and tested.
- D1 migrations must be applied in order against the real database; configure the R2 bucket CORS rule for the admin origin and test presigned image upload, metadata completion, public/private preview, and deletion against live Cloudflare resources.
- Programs, events, and organization settings are now implemented in source but have not passed a verified workspace build or live deployment test. Team member management remains optional/not implemented.
- Enquiry flow is not yet proven end-to-end. Configure `PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`, approve privacy/retention wording, configure email notification if required, and run a live submission-to-admin test.
- Volunteer-interest intake is implemented using the existing enquiry inbox and is disabled by default; Get Connected must confirm recruitment and explicitly enable it.
- The public site has provisional organization copy and temporary stock images. Approved Get Connected details, images, email, and domain are needed before launch.
- Full SEO/structured-data review, accessibility audit, security review, backups/restore test, and deployment verification remain. The privacy notice is a draft only and needs approved contact and retention language.
- Sponsorships, sponsor management, online donations, and fundraising/payment processing are outside the current release scope.
- Homepage program concepts, stock photography, and provisional copy must be confirmed/replaced with official NGO information before publication.

## Environment setup still required
- Configure ACCESS_TEAM_DOMAIN, ACCESS_AUD, ADMIN_EMAILS, ALLOWED_ORIGINS, R2_ACCOUNT_ID, and R2_BUCKET_NAME; set R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY in local `apps/api/.env` or the uncommitted `wrangler.jsonc` `vars` configuration; no Wrangler secret commands are used.
- Create the D1 database and R2 bucket; replace the D1 ID and verify bucket names.
- Set NEXT_PUBLIC_API_BASE_URL for admin and PUBLIC_API_BASE_URL for the Astro website; set `PUBLIC_TURNSTILE_SITE_KEY` for the website build and `TURNSTILE_SECRET_KEY` in local `apps/api/.env` or the uncommitted `wrangler.jsonc` `vars` configuration; no Wrangler secret commands are used.
- Apply migrations, deploy API, deploy website, configure Access for the deployed admin/API, then test an actual admin login and public story publication.

## Honest readiness
The foundation, program/event content workflow, organization settings, and initial enquiry workflow are present in source. The homepage content editor and contact inbox workflows have been added to the source, but the product is not launch-ready or proven end-to-end until CI completes, production Turnstile configuration, privacy/retention controls, Cloudflare resources, and live smoke tests are addressed.
