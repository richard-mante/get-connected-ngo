# Get Connected — staff guide

This guide describes the admin/CMS tools retained in the repository and the current public website behaviour. Admin access is protected by Cloudflare Access.

## Important: public website is currently API-independent
The public Astro website is maintained directly in `apps/website/src`. It does not currently fetch content, media, or organization settings from the Worker API. Changes made in the admin CMS do **not** automatically appear on the public website at this time.

The public site currently uses:
- Authored homepage copy and local images.
- A founder-led About page.
- Static program focus areas.
- A static past-event archive using images in `apps/website/public/events`.
- A contact form that is not yet connected to an API or email destination.

## Admin CMS retained for future use

### Website content
The **Website content** editor changes homepage content settings in the API. Those settings are retained for future use but are not currently consumed by the public website.

### Stories and pages
1. Open **Content** in the admin.
2. Choose a content type when creating a record.
3. Add a title, URL slug, summary, and rich-text body.
4. Use the media picker only for approved public images; provide meaningful alt text.
5. Save as draft or publish.

CMS stories and pages can be managed in the admin, but public story and CMS page routes have been removed. Publishing a record does not create a public page.

### Programs
Program records and their structured objectives can still be managed in the admin. The public Programs page currently presents authored focus areas in `apps/website/src/pages/programs/index.astro`; it does not display CMS program records.

### Events
Event records can still be managed in the admin. The public Events page currently displays a static archive of three past events. To update the public archive, edit `apps/website/src/pages/events/index.astro` and add approved event poster/image files under `apps/website/public/events`. The public site does not currently display CMS events or event detail routes.

### Organization settings
The admin settings editor and protected settings API remain available. Public website contact details, footer copy, and homepage content are currently authored in the website source rather than read from these settings.

## Media gallery
Use **Media gallery** to upload approved images and other supported assets, search/filter them, update alt text and captions, set public/private visibility, preview them, and delete unused assets. The public website currently uses local files from `apps/website/public`, not the API's media route or R2 gallery. Copy approved public website images into that folder and reference them with root-relative paths.

## Volunteer interest and enquiries
The Get Involved page currently directs visitors to the Contact page. There is no public volunteer-interest submission form.

The Enquiries inbox and API endpoint remain in the repository for future use, but the public contact form does not call the API. Until the official contact email is configured, the form clearly tells visitors that their message has not been sent. Once the email is confirmed, set the `data-contact-email` attribute in `apps/website/src/components/EnquiryForm.astro`; the form will prepare a message in the visitor's email application.

## Launch and privacy reminders
- Confirm the official email address and public domain.
- Review and approve the privacy notice and retention/deletion policy.
- Do not configure `PUBLIC_API_BASE_URL` or Turnstile for the public website while the form remains disconnected.
- Never put confidential or sensitive personal information into public pages or story content.
- Do not publish sponsor-related sections or features; sponsorships are outside the current release.
