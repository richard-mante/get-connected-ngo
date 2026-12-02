# Implementation Status

## Implemented in the repository
- pnpm/Turborepo monorepo with Astro public site, Next.js admin, Cloudflare Worker API, shared Zod contracts, and D1/Drizzle schema/migrations.
- Public Astro homepage and pages are authored locally; the public website no longer fetches content or settings from the Worker API. The About page is founder-led, Programs presents static focus areas, and Events displays a static archive.
- Public CMS rendering and dynamic CMS routes have been removed from the website; the admin CMS/API remains in the monorepo for future use.
- Admin content editor, media library, and Website content editor remain available in the admin/API source. Their CMS content and settings are not currently consumed by the public website.
- R2 media library workflow with S3 Signature Version 4 presigned PUT URLs: authenticated signing endpoint, direct browser-to-R2 upload, verified completion into D1, private/public visibility, metadata editing, private preview, and reference-aware deletion. R2 S3 credentials stay server-side; browser upload CORS must be configured on the bucket.
- Worker API with health route, published-content reads, Access-protected admin content/media routes, D1 persistence, R2 storage, and minimal feature-oriented Clean Architecture.
- Contact form is present on the contact page only. It does not call the API or send/store messages until the official contact email is configured. The protected admin inbox and enquiry API remain available for future use.
- The Get Involved page now directs people to the contact form; volunteer-interest API intake is not connected to the public website.
- Programs and Events are static public pages. Three dated past events are shown from the supplied posters; CMS detail routes and API fetches have been removed.
- Public pages are maintained directly in the website source. CMS-created pages are not routed to the public site.
- Sitemap and robots.txt endpoints, canonical URLs, Open Graph metadata, and a privacy-notice draft are present. The privacy wording requires organization review.
- Admin organization settings and their protected API remain in source, but public SEO, homepage copy, and contact details are authored directly in the website. No settings API call is made from the public site.
- D1 migrations added for organization settings, structured content metadata, and enquiry rate-limit storage.
- The retained enquiry API endpoint includes a honeypot and D1-backed rate limiting. The public contact form does not currently call that endpoint; Turnstile is not used by the public site.
- GitHub Actions checks for workspace checks, static checks, and builds; workflow is configured for the `main` branch.
- Product scope and release acceptance checklist documented in [LAUNCH_SCOPE.md](./LAUNCH_SCOPE.md). Sponsorships are explicitly excluded from this release.

## Not yet end-to-end / launch blockers
- No verified successful install, type-check, lint, or build yet. Recent Actions runs continue to fail very quickly with no job logs/steps available; this has not provided a code-level pass or actionable compiler output. Treat CI as unverified until a complete job runs.
- The repository cannot be built in this working environment because outbound GitHub access is unavailable. Run the workflow again once runners are available and fix any actual code failures it reports.
- Cloudflare D1 and R2 resources are not provisioned; `wrangler.jsonc` files still contain placeholder team/audience/database/account values. R2 signing credentials are configured as Worker secrets; non-secret Worker configuration remains in `wrangler.jsonc`. Previously committed R2 credentials were removed from the current file and must be rotated because repository history may still expose them.
- Cloudflare Access applications, allowed origins, staff access policies, and production environment variables must be configured and tested.
- D1 migrations must be applied in order against the real database; configure the R2 bucket CORS rule for the admin origin and test presigned image upload, metadata completion, public/private preview, and deletion against live Cloudflare resources.
- Programs, events, and organization settings are now implemented in source but have not passed a verified workspace build or live deployment test. Team member management remains optional/not implemented.
- Public contact submission is intentionally disconnected pending the official email address. The privacy notice and retention wording still require organization approval; the retained API-to-admin flow has not been live-tested.
- Volunteer-interest intake is not exposed on the public website; the Get Involved page links to Contact.
- Founder portrait, citation, quote graphics, and event posters have been copied into `apps/website/public`. Abraham Addo's supplied profile is published; the official contact email and site domain still need confirmation.
- Full SEO/structured-data review, accessibility audit, security review, backups/restore test, and deployment verification remain. The privacy notice is a draft only and needs approved contact and retention language.
- Sponsorships, sponsor management, online donations, and fundraising/payment processing are outside the current release scope.
- Program focus areas are based on the founder's supplied profile, not presented as a CMS list of active programs. Confirm the exact program names and descriptions before launch.

## Environment setup still required
- Configure ACCESS_TEAM_DOMAIN, ACCESS_AUD, ALLOWED_ORIGINS, R2_ACCOUNT_ID, and R2_BUCKET_NAME; set `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` as Worker secrets for deployment or in the ignored local `apps/api/.env` for development.
- Create the D1 database and R2 bucket; replace the D1 ID and verify bucket names.
- Set NEXT_PUBLIC_API_BASE_URL for admin and PUBLIC_API_BASE_URL for the Astro website; 
- Apply migrations, deploy API, deploy website, configure Access for the deployed admin/API, then test an actual admin login and public story publication.

## Honest readiness
The admin/API foundation and CMS workflows remain in source, while the public website is now API-independent and maintained directly in Astro. The contact form is not connected to email or API yet. Launch readiness still depends on a successful CI/build, approved privacy/contact details, Cloudflare configuration, and live smoke tests.
