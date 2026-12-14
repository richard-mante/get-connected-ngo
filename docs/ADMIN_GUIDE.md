# Get Connected — staff guide

The staff workspace is protected by Cloudflare Access. Use it to manage repeatable published content and operational submissions, not to rewrite the organization's website.

## What belongs in the CMS

The CMS is for records that are created, updated and published over time:
- **Programmes:** programme descriptions, focus areas, objectives and publication status.
- **Events:** event details, schedules, locations and registration links.
- **Stories/news:** editorial updates and community stories.
- **Media:** approved reusable images and other supported assets.

Opportunities, community registrations, mentorship submissions, session registrations and enquiries have their own dedicated admin workflows.

## What does not belong in the CMS

The homepage's fixed copy, About page, organizational history, mission, vision, navigation, page layouts, footer wording, and other permanent website text are maintained in the Astro website source. They cannot be edited through the CMS. Changes to these areas should be made as reviewed code changes so the organization's public identity and messaging remain deliberate and consistent.

There is no generic page builder or CMS page content type. Do not create website pages as content records.

## Staff access

The admin hostname is protected by Cloudflare Access. Application access is also checked against active staff records in D1. An owner can add, assign roles to, and disable staff records from **Staff access**. Adding a record does not send an invitation: the person must separately be allowed by the Cloudflare Access application policy.

- **Owner:** full access, including staff management.
- **Administrator:** access to all operational modules, but cannot manage staff accounts.
- **Content editor:** can create and manage CMS content and media; cannot access enquiries, registrations, opportunities or organization settings, and cannot delete media.

Initial owners are provisioned from the Worker `ADMIN_BOOTSTRAP_EMAILS` variable. Owner records cannot be changed from the staff screen.

## Creating and publishing content

1. Open **Programs**, **Events**, or **Content library** in the admin.
2. Create the appropriate record and provide its title, slug, summary and relevant structured details.
3. Add an editorial body where the content type requires one.
4. Select approved public media from the media gallery and provide meaningful alt text.
5. Save a draft while preparing the record; publish only after editorial review.
6. Verify the published item on the public website after its required build/deployment step. Events and other runtime API experiences follow their documented API delivery path.

## Media gallery

Use **Media gallery** to upload approved assets, update alt text and captions, set public/private visibility, preview assets and delete unused assets. Public images used in published content must be selected from managed public media. Do not upload confidential or unapproved material.

## Organization settings and privacy

Organization settings contain operational controls only, currently the volunteer-interest submissions toggle. They do not expose organization name, contact copy, footer text, SEO wording, or other public website text. Fixed public information is maintained in the website source.

Review the approved privacy notice, consent language and retention/deletion policy before handling personal submissions. Staff-only records must remain in the protected admin workspace. Do not expose personal registration details in public content.

## Launch reminders

- Confirm the official email address and public domain.
- Obtain approval for privacy, consent and retention wording.
- Automated email delivery remains unconfigured until the organization chooses a provider and sender details.
- Sponsorships, donations and fundraising workflows are outside the current release.
