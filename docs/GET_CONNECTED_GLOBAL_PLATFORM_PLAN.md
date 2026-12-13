# GET CONNECTED GLOBAL — Platform Expansion Plan

## Purpose

Evolve the existing Get Connected NGO website into the public digital platform for **GET CONNECTED GLOBAL**, a youth-driven development initiative founded on 15 June 2020 by Abraham Nii Addo. Preserve the existing Astro, Next.js, Cloudflare Workers, D1, Drizzle, and R2 architecture wherever it is sound. Deliver this as an incremental expansion of the current repository, not a rewrite.

This document is the implementation baseline for the new organisation brief. It supersedes conflicting public-site scope decisions in older planning documents where the new brief explicitly requests a capability. It does not silently authorize unrelated features.

## Approved organisation content

### Brief bio

GET CONNECTED GLOBAL is a youth-driven development initiative founded in 2020 with a mission to bridge the gap between classroom education and real-world readiness. Through virtual and in-person programs, mentorship, career development sessions, and strategic global partnerships, we inspire, equip, and connect young people to opportunities that build purpose-driven lives and careers. With the belief that “your network is your net worth,” we create platforms where youth can learn, grow, and thrive through value-based relationships and transformative learning experiences. From Ghana to the world, GET CONNECTED GLOBAL is raising the next generation of leaders, innovators, and change-makers.

### Vision

To become a globally accredited youth development organization championing change and impact.

### Mission

To bridge the gap between classroom education and real-world readiness, empowering young people to build purpose-driven lives and careers.

### Motivation

“The only time you get to materialize your dream is here and now, not there and then. Tomorrow isn’t promised and thus you only make provision for your future by making use of your today.”

### Why GET CONNECTED GLOBAL?

There is a growing gap between knowledge taught in class and the knowledge needed to thrive in the world of work. GET CONNECTED GLOBAL contributes to efforts to close this gap by providing learning, guidance and development opportunities beyond the classroom.

### How it started

GET CONNECTED GLOBAL was created to inspire, develop and transform young people through career development sessions, training and mentorship programmes. The initiative was founded on 15 June 2020 by Abraham Nii Addo, a Ghanaian youth development activist and Pan-Africanist.

### Founder

**Abraham Nii Addo — Founder & Executive Lead, GET Connected Global**

Abraham Nii Addo is a Ghanaian youth development advocate, human rights practitioner, and Pan-Africanist driven by the conviction that every young person deserves the opportunity, guidance, and platform to realise their full potential.

As Founder and Executive Lead, Abraham works to empower young people and women through career development, mentorship, leadership, entrepreneurship, personal branding, and skills development. Since founding the organisation in 2020, he has championed initiatives connecting young people to knowledge, opportunities, networks, and the inspiration to shape their futures with confidence and purpose.

With a background in Banking and Finance from the University of Professional Studies, Accra (UPSA), Abraham brings financial insight, strategic thinking, community engagement, and social impact leadership to his work. His experience in human rights advocacy, justice sector reform, project coordination, and stakeholder engagement has strengthened his commitment to inclusive communities and sustainable development.

As a Pan-African advocate and youth leader, he believes in collaboration, cross-cultural exchange, and collective action to build a continent where young people are active architects of its future.

His leadership is guided by the belief that when young people are connected to the right opportunities, equipped with the right skills, and inspired by the right purpose, they can transform their lives and the world around them.

Through GET Connected Global, Abraham continues building bridges, nurturing potential, and creating a global community of young people equipped to lead, innovate, and make meaningful impact. His vision is a generation driven by purpose, guided by priorities, and defined by excellence and positive change.

Editorial note: preserve the supplied biography's meaning. Copy-edit spelling, punctuation and consistency without inventing credentials, awards, employers or dates.

## Public information architecture

Primary navigation:
- Home
- About Us
- Programmes
- Opportunities
- Impact
- Stories
- Get Involved
- Contact

About Us sub-navigation:
- Our Story
- Vision and Mission
- Our Values
- Our Founder
- Our Team
- Our Partners

Get Involved sub-navigation:
- Become a Volunteer
- Become a Mentor
- Become a Partner
- Support Our Work
- Join Our Community

Each navigation destination must resolve to a meaningful page or section with relevant approved content, suitable imagery, accessible interaction and a clear next action. Do not ship dead links or placeholder controls. Team and partner profiles must remain unpublished until approved names, roles, descriptions and media are supplied.

## Programmes

Create six programme-area records/pages:
1. Career Development
2. Mentorship and Personal Branding
3. Leadership and Entrepreneurship
4. Skills and Digital Development
5. Youth Civic Engagement
6. Women and Youth Empowerment

Each programme needs a concise summary, full description, relevant image with alt text, and an appropriate call to action. Do not invent programme dates, delivery locations, outcomes or eligibility rules.

## Impact and counters

The brief supplies these candidate figures:
- 200+ young people reached
- 20+ virtual learning engagements
- 6+ years of youth empowerment
- 15+ countries or communities reached — explicitly unverified

Treat all figures as organisation-provided claims requiring approval and evidence before public launch. Do not calculate or silently update the years figure; make it an editable approved content value. Do not publish the 15+ figure until verified. Implement accessible count-up animation triggered on first viewport entry, with reduced-motion support and a non-animated final value for assistive technology.

## Opportunity Hub

Public experience:
- Search and browse published opportunities.
- Filter by category, country, deadline, education level and opportunity type.
- Opportunity detail route with summary, eligibility, requirements, deadline, application instructions, and an external application URL where supplied.
- Clearly distinguish open, closing soon, closed and archived opportunities using date-aware logic and timezone-safe date handling.
- Empty, loading, error and no-results states.
- Do not accept applications or collect applicant documents unless a separate application workflow is approved.

Admin experience:
- Create, edit, preview, publish, unpublish and archive opportunities.
- Validate required fields and slugs.
- Manage categories and filter metadata.
- Record who created/updated content and timestamps where the existing auth model supports it.
- Public APIs expose published records only; draft/private content remains protected.

## Youth community registration

Provide a public, accessible registration form collecting only:
- Name
- Email
- Country
- Area(s) of interest
- Professional or educational background

Include clear purpose and privacy/consent wording approved by the organisation, server-side validation, spam/rate protection, duplicate handling, and safe storage. Provide a success state only after the server confirms receipt. Send confirmation and upcoming-programme information only through an explicitly configured email provider and approved templates. Never claim an email was sent if delivery is not configured or fails. Admin users need a privacy-conscious registrant list, detail view, export only if approved, and retention/deletion controls.

## Mentorship

Public pages and flows:
- Mentor information and mentor application.
- Mentorship request for young people.
- Area-of-interest selection.
- Mentorship programme information.
- Session listing and registration.

Admin workflows:
- Review mentor applications and mentorship requests.
- Manage mentorship programmes and sessions.
- View registrations and update operational status.
- Restrict personal information to authorized staff; do not expose registrant or mentor records publicly.

Do not promise mentor matching, messaging, video calls, calendar integrations or automated matching until those workflows are separately designed and implemented.

## Get Involved

Provide distinct pages or focused sections for volunteer, mentor, partner, support-the-work and community participation. “Become a Partner” is a relationship enquiry, not a sponsorship product. Do not introduce sponsor tiers, sponsor packages or a sponsorship CRM. “Support Our Work” must not imply online donations or payment processing unless the organisation separately approves that scope.

## CMS and architecture

- Keep Astro as the public website and Next.js as the staff administration application.
- Keep Cloudflare Workers as the API, D1 with Drizzle for structured data, and R2 for approved media.
- Connect the public website to published CMS content through stable, validated API contracts.
- Reuse existing authentication, media, settings, content and enquiry infrastructure after auditing it; avoid parallel or duplicate systems.
- Add typed schemas, input validation, migrations, API authorization and tests for new data models and endpoints.
- Public endpoints must return published, intentionally public fields only.
- Keep secrets out of source control. Use environment configuration for email delivery and other external services.
- Do not add Firebase, payment processing, or unrelated infrastructure.

## Delivery sequence

1. Repository audit and implementation map: inspect apps, packages, API routes, D1 schema/migrations, admin modules, public routes, tests, deployment and existing CI. Mark implemented, partial, disconnected and missing capabilities.
2. Organisation identity and public information architecture: update branding, navigation, homepage, About, founder, programme pages, impact and contact/get-involved routes using approved supplied copy.
3. CMS-to-public integration: establish typed published-content contracts and connect public routes to CMS content, with safe fallback and robust loading/error states.
4. Opportunity Hub: schema, migrations, protected admin management, public listing/filter/detail routes and tests.
5. Community registration: privacy review, schema, validated endpoint, form, admin workflow and configured confirmation email.
6. Mentorship: mentor applications, requests, programme/session management, registration and admin workflows.
7. Quality and launch: accessibility, reduced motion, SEO, performance, security, privacy/retention, email delivery verification, deployment smoke tests and documentation.

## Acceptance principles

- No fabricated facts, metrics, team members, partners, testimonials, events or programme outcomes.
- No dead navigation links or fake forms.
- All public submission flows use server-side validation and honest success/failure states.
- All administrative write operations require authorization.
- Draft content is never exposed by public endpoints.
- Personal data is minimized, access-controlled and covered by an approved privacy/retention policy.
- Animations are performant, keyboard-independent and respect reduced motion.
- Every new feature includes meaningful automated tests and documented operational configuration.
- Existing functionality must not be removed merely to simplify implementation.
- Merge completed, reviewed work into main promptly; do not claim a PR is merged until GitHub confirms it.
