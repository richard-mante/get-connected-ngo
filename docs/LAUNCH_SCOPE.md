# Get Connected — launch scope and completion checklist

This document records the current public-site scope and the retained staff CMS/API. The public website is currently maintained directly in Astro and is not connected to the CMS/API. The admin CMS remains available in source for possible future integration.

## Product boundary

**Current public website:** home, founder-led About, static Programs focus areas, static past Events archive, Get Involved, Contact, Privacy, and 404. **Retained admin/backend:** CMS, media library, organization settings, API, and enquiry inbox source; these are not currently connected to the public website.

**Explicitly excluded from this release:** sponsorships of every kind (sponsor packages, sponsor tiers, sponsor applications, sponsor logos/sections, sponsor CRM or dashboards); online donations/fundraising and payment processing; e-commerce; ticketing; public member accounts/portals; mobile app; advanced volunteer CRM; newsletter automation; multi-tenant features; advanced analytics; AI content generation.

Sponsorships must not appear in navigation, public page content, admin modules, data models, or launch acceptance criteria. Do not add sponsorship functionality unless the organization requests it later. Donations are also out of scope unless separately confirmed.

## 1. Public website

### Required pages
- Home: approved introduction, mission/vision summary, approved featured programs, latest stories, upcoming events, participation/contact calls to action.
- About: approved background, mission, vision, values, and organizational approach.
- Programs index with authored focus areas; no CMS detail routes.
- Stories/news are currently removed from public navigation and routes.
- Events index with a static past-event archive and an upcoming-events empty state; no CMS detail routes.
- Team page only when approved names, roles, and photographs are supplied.
- Get involved page explaining verified participation opportunities, including volunteering where available.
- Contact page with approved phone/social details and a form prepared for email integration; the form does not submit until the official email is configured.
- Privacy notice and any required accessibility/legal information.
- Custom 404 and useful empty, loading, and error states.

Do not fabricate organizational history, staff, programs, locations, outcomes, statistics, testimonials, partners, or contact information. Use clearly marked placeholders until approved content is provided.

### Public experience
- Responsive mobile/tablet/desktop layouts.
- Accessible semantic structure, keyboard operation, visible focus, labels, contrast, and reduced-motion support.
- Performance-conscious images, fonts, and animation.
- Page titles/descriptions, canonical URLs, Open Graph metadata, sitemap, robots.txt, and appropriate structured data.
- Search only if the published content volume justifies it for launch; otherwise defer rather than shipping a nonfunctional search box.

## 2. CMS content types

The staff CMS should manage:

- Pages (structured page content; no arbitrary unsafe HTML).
- Programs (title, slug, summary, full content, objectives/activities where approved, cover media, status, dates if relevant).
- Stories/news (title, slug, summary, rich content, cover media, author/byline if approved, publication date, status).
- Events (title, slug, summary, content, start/end date and timezone, location or online details, media, optional external registration/enquiry URL, status).
- Team members (optional module; name, approved role/biography/photo, display order, publication state).
- Media (upload, metadata, alt text, caption, visibility, preview, reuse, reference-aware deletion).
- Enquiries and volunteer-interest submissions.
- Organization settings (approved logo/name, contact channels, address if public, social links, footer text, default SEO metadata, optional announcement).

Every content type needs appropriate create/edit/preview/publish/unpublish/archive behavior, validation, empty/loading/error states, and a clear slug strategy. Avoid creating an elaborate workflow or permission matrix for the first release.

## 3. Public participation and inboxes

### General enquiries
- Contact form fields include name, email, subject, message, optional phone, privacy notice, and consent. The current form does not call the API or transmit/store submissions.
- Client-side validation and an honest disconnected-state message. Server validation, honeypot, D1 rate limiting, and API submission are only applicable if the public form is reconnected to the retained API.
- No public contact submissions are currently stored in D1. The protected API/admin inbox remains in source for future use.
- Admin inbox: search/filter, newest first, pagination, detail view, status, internal note, optional assignee, received timestamp, and reply handoff.
- Statuses: new, in progress, responded, archived.
- Automatic email notifications are not included. Staff use the mailto reply handoff from the inbox; the platform does not send emails.
- Never log full message bodies or personal contact details.

### Volunteer interest
The public Get Involved page currently links visitors to Contact. A volunteer-interest intake is not exposed until Get Connected confirms recruitment and chooses an email/API submission method.

## 4. Authentication, privacy, and operations
- Admin protected by Cloudflare Access; configure authorized staff identities in Access policies and enforce server-side JWT validation on every protected API route.
- Keep personal enquiry/volunteer data private; least-privilege access.
- Validate uploads by size/type, generate opaque object keys, and keep private media private.
- Configure CORS to exact approved origins.
- Configure secrets/variables outside source control.
- D1 migrations applied in order; backups and restore procedure documented and tested.
- Retention/deletion policy for enquiry and volunteer submissions approved by the organization.
- Error logging/monitoring without sensitive payloads.
- Basic security and dependency review before launch.

## 5. Launch acceptance tests
1. Staff can authenticate and access the admin CMS; unauthenticated users cannot access protected data.
2. Admin CMS records can be created and managed, but they do not currently appear on the public website.
3. The public Events archive displays the three supplied past-event posters and accurate dates.
4. Staff can upload media, add alt text/caption, choose visibility, reuse it, and delete only when safe.
5. The contact form clearly states that it is not connected until an official email is confirmed; it must not claim a message was sent.
6. Get Involved routes to the Contact page; no volunteer form is active.
7. Public forms reject invalid/spam submissions and are rate limited.
8. SEO metadata, sitemap, robots, responsive layouts, keyboard accessibility, reduced motion, 404, and error states are checked.
9. CI install/check/lint/build succeeds; deployed Cloudflare smoke tests pass.
10. Approved official content, images, contact details, privacy notice, domain, and staff access list are in place.

## 6. Delivery order
1. Polish and verify the public Astro pages, local image paths, responsive layouts, and SEO.
2. Keep the admin CMS/API available but separate from the public website until integration is explicitly requested.
3. Maintain static Programs focus areas and the static Events archive using approved content.
4. Confirm official contact email, domain, and approved organizational content.
5. Connect the contact form to the confirmed email destination; consider volunteer intake only after recruitment is confirmed.
6. Finish SEO, accessibility, security, backup, deployment, and end-to-end validation.

## Organization inputs required before launch
Get Connected must confirm the official contact email and domain, approve privacy/retention wording, and review the authored focus areas and event archive. Founder name, biography, portrait, citation, and event posters have been supplied.
