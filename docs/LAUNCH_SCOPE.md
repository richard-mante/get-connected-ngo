# Get Connected — launch scope and completion checklist

This document describes the current hybrid platform: a statically generated Astro public website, a Cloudflare Worker API, and a protected Next.js staff workspace. The public site is intentionally static for performance, while selected public experiences use the API for published content and form submissions.

## Product boundary

**Public website:** authored organizational pages and programme focus areas, published CMS programmes and stories, upcoming events, opportunity listings, mentorship information and applications, community registration, contact, privacy, and participation pages.

**Staff platform:** protected CMS, programme/story/event publishing, media library, organization settings, enquiries, community registrations, mentorship applications/requests, and mentorship-session registrations.

**Explicitly excluded from this release:** sponsorship packages, sponsor tiers/applications/logos/CRM; online donations, fundraising and payment processing; e-commerce; ticketing/payments; public member accounts or portals; mobile app; advanced volunteer CRM; newsletter automation; multi-tenant features; advanced analytics; AI content generation.

Sponsorships and donations must not be introduced unless the organization explicitly requests them.

## 1. Public website and content delivery

- Astro generates the public website as static files. The public pages remain fast and can be served independently of a running web server.
- Authored pages and the six curated programme focus areas are included in the website source.
- Published CMS programmes and stories are served at runtime by the Worker API. Their indexes and detail pages reflect current published records without requiring a website rebuild or redeployment. Publishing, editing, unpublishing or archiving takes effect through the API; the static sitemap is refreshed only on the next website build.
- The sitemap is generated as part of the static build and includes authored routes plus published CMS programme/story routes available to the build.
- The Events page fetches published upcoming events from the Worker API in the visitor's browser. Past-event archive items remain authored in the website.
- Opportunities, mentorship, community registration, and other API-backed public experiences require the Worker API to be deployed and reachable. Their failure states must be honest and must not claim a submission succeeded when it did not.
- The website build should receive `PUBLIC_API_BASE_URL` so it can discover published CMS programme/story routes and produce an up-to-date sitemap. If the API is unavailable during build, fallback behavior may omit CMS routes; this must be treated as a deployment warning and verified before release.
- Keep the public website usable when no optional CMS content exists. Never fabricate organizational history, staff, programs, locations, outcomes, statistics, testimonials, partners, or contact information.

## 2. CMS content types

Staff CMS workflows cover only repeatable, publishable records and operational data:
- Programs (title, slug, summary, body, metadata, publication state).
- Stories/news (title, slug, summary, body, publication state and publication date).
- Events (title, slug, summary, body, start/end date and timezone, location/online details, optional external registration URL, publication state).
- Media (upload, metadata, alt text, caption, visibility, preview, reuse and reference-aware deletion).
- Organization settings and enquiry management.
- Community registrations and mentorship applications, requests, programmes, sessions and session registrations.

The CMS must never edit fixed website copy or page structure. Homepage text, About page, mission, vision, navigation, footer, and other fixed organizational copy are maintained in the website source and changed through code review. CMS content types are limited to programmes, stories/news, and events; opportunities and operational submissions use their dedicated workflows. Do not add a page builder or generic page content type.\n\nPublished content must be validated and safely rendered. Public pages must not render arbitrary unsafe HTML from CMS content.

## 3. Public participation and submissions

- Community registration collects the details and interests needed to share relevant programme/community updates, with explicit consent and privacy notice.
- Mentorship mentor applications and mentee requests collect relevant background, focus areas and consent.
- Published mentorship sessions can accept registrations while registration is open. Duplicate registrations and excessive attempts are rejected.
- Opportunities and upcoming events are published through the API. External registration links must be validated before rendering.
- General contact enquiries are stored in D1 and appear in the protected admin inbox. Automated contact email delivery remains unconfigured until the organization confirms its official destination and provider. Do not claim that an email was sent when delivery is not configured.
- Automated confirmation and programme-update emails remain pending provider selection and end-to-end configuration. The API currently reports when confirmation email delivery is not configured.
- Public form endpoints require server-side validation, honeypot handling, rate limiting, and optional Cloudflare Turnstile verification when configured.
- Staff-only registration and enquiry records must remain behind server-side application session validation and staff-role authorization. Never expose personal registration details through public content endpoints.

## 4. Authentication, privacy, and operations

- Protect the admin application and all admin API routes with Cloudflare Access; validate JWTs server-side on every protected route.
- Restrict CORS to exact approved origins.
- Keep API secrets outside source control. R2 signing credentials must be Worker secrets, not Wrangler vars.
- Validate uploads by size/type, use opaque object keys, and enforce intended public/private visibility.
- Apply D1 migrations in order. Document and test backups and restoration before launch.
- Obtain organizational approval for the privacy notice, consent language, and data-retention/deletion policy.
- Log operational errors without full message bodies, credentials, or unnecessary personal information.
- Review dependencies, security controls, accessibility, and production configuration before launch.

## 5. Launch acceptance tests

1. Staff can authenticate through Cloudflare Access; unauthenticated and inactive users cannot read or mutate protected records. Owners can manage staff, administrators can manage operational modules, and content editors are restricted to content/media routes by the API.
2. Staff can create, edit, preview, publish and unpublish supported CMS content.
3. Published CMS programmes and stories appear through the runtime API without a website rebuild; verify their public detail pages and confirm the sitemap is refreshed on the next website build.
4. Upcoming published events appear on the public Events page; past-event archive items remain visible.
5. Opportunity listings and public mentorship/community flows work against the deployed API and show useful empty/error states.
6. Public registration endpoints reject invalid, duplicate and spam submissions and enforce rate limits.
7. Admin users can review and manage community, mentorship, session registrations and contact enquiries, including deleting records when required, without exposing them publicly.
8. Media upload, metadata completion, public/private preview and reference-aware deletion work against the configured R2 bucket.
9. A public contact enquiry is stored in D1, appears in the protected admin inbox and can be deleted by an authorized administrator. Contact and automated email flows accurately communicate their configured/not-configured status.
10. SEO metadata, sitemap, robots, responsive layouts, keyboard accessibility, reduced motion, 404 and error states are checked.
11. CI install, checks, lint and builds complete successfully; deployed Cloudflare smoke tests pass.
12. Approved organizational content, images, contact details, privacy notice, domain and staff access list are in place.

## 6. Delivery order

1. Complete and verify public website and CMS/API integration, including runtime content delivery and build-time sitemap generation.
2. Complete API-backed opportunity, community and mentorship flows end to end.
3. Verify admin authentication, CMS workflows, registrations, media and D1 migrations.
4. Confirm official contact email and choose an email delivery provider before implementing automated delivery.
5. Obtain approval for organizational content, privacy/consent wording and retention policy.
6. Complete SEO, accessibility, security, backup/restore, CI and deployment verification.

## Organization inputs still required

- Official contact email and domain confirmation.
- Approved privacy notice, consent wording and data-retention/deletion policy.
- Email provider and sender-domain configuration for automated confirmations and updates.
- Final approval of programme descriptions, event details, contact information and any optional team profiles.
- Cloudflare account resources, Access policies and production secrets/configuration.
