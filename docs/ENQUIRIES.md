# Enquiries — current public-site behaviour

The public website currently displays a contact form, but it is intentionally not connected to an API or email service yet.

## Public website
- Accessible form fields: name, email, subject, message; phone is optional.
- A privacy notice link and required consent checkbox are shown.
- The form does not call the Worker API, submit data to Get Connected, or store submissions.
- Until the official contact email is confirmed, submitting the form displays a clear message that the enquiry has not been sent.
- Once an official email is confirmed, set it on the form's `data-contact-email` attribute. The form will prepare a message in the visitor's default email application; the visitor must review and send it.
- Do not present a success state or imply that an enquiry was received before an actual submission mechanism exists.

## API and admin inbox retained for later
The repository still contains the enquiry Worker route and protected admin inbox for future use:
- Public endpoint: `POST /api/v1/enquiries`.
- Admin list: `GET /api/v1/admin/enquiries?status=new&limit=25&offset=0`.
- Admin update: `PATCH /api/v1/admin/enquiries/:id` with status and optional internal note.
- Admin endpoints require valid Cloudflare Access authentication.

These API capabilities are not currently called by the public website. Do not configure Turnstile or the public API URL for the website form while it remains disconnected.

## Before enabling email or API submission
- Confirm the organization's official email/contact details.
- Review and approve the privacy notice, retention period, and deletion process.
- If API submission is reintroduced, test public submission → D1 persistence → admin inbox → status/note update → reply handoff.
- Keep message bodies and personal contact details out of logs.
