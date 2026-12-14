# Get Connected NGO

A digital platform for Get Connected, organized as a pnpm/Turborepo monorepo.

## Stack
- pnpm + Turborepo
- Astro static public website
- Next.js admin CMS with Tiptap
- Cloudflare Workers API
- Cloudflare D1 + Drizzle ORM
- Cloudflare R2 media library
- GSAP + ScrollTrigger and Lenis for motion

## Architecture

This is a **hybrid static + API-backed platform**. The Astro website is generated as static files, while selected public experiences use the Cloudflare Worker API. Published CMS stories and programmes are loaded from the Worker API at runtime, including their detail pages, so publishing, editing, unpublishing or archiving content takes effect without rebuilding the website. Upcoming events and public registration/opportunity experiences also use the API at runtime.

The Worker is the composition root; each feature is organized into route → service → repository, with shared contracts in `packages/shared`. We avoid layering frameworks or abstractions that only forward calls.

- `apps/website` — Astro public site
- `apps/admin` — Next.js CMS/admin with Tiptap
- `apps/api` — Cloudflare Worker HTTP API
- `packages/shared` — shared Zod validation and contracts
- `packages/database` — Drizzle schema and D1 migrations

See [API architecture](apps/api/ARCHITECTURE.md) for request flow and responsibilities.

## Development

Requires Node.js 20+ and pnpm 9.

Create a local `.env` file in each app that needs environment values:
- `apps/api/.env` — Worker local variables and credentials, including a 32-byte minimum `RATE_LIMIT_SECRET`
- `apps/admin/.env` — admin API base URL
- `apps/website/.env` — `PUBLIC_API_BASE_URL` for build-time published content discovery and runtime API-backed public experiences

Use `.env` only. Do not create `.dev.env`, `.dev.vars`, or example env files. All `.env` files are ignored by Git.

```bash
pnpm install
pnpm dev
```

Run an individual app:

```bash
pnpm --filter @get-connected/website dev
pnpm --filter @get-connected/admin dev
pnpm --filter @get-connected/api dev
```

Production builds require `NEXT_PUBLIC_API_BASE_URL` for the admin app and `PUBLIC_API_BASE_URL` for the website. Both must be absolute HTTPS URLs; production builds fail early if either is missing or points to localhost.

Validate and build the workspace:

```bash
pnpm check
pnpm build
```

## Cloudflare setup

1. Create the D1 database and R2 bucket referenced by `apps/api/wrangler.jsonc`.
2. Replace the D1 database ID and Cloudflare account ID placeholders; keep the R2 bucket name consistent with the configured bucket.
3. Configure Cloudflare Access applications for both the entire admin hostname and the API hostname. Do not protect only API endpoints; the admin UI itself must sit behind Access. Set the Access team issuer, application audience and allowed CORS origins in Wrangler variables. Restrict staff identities through Access application policies.
4. Set `ADMIN_BOOTSTRAP_EMAILS` to the comma-separated email address(es) of the initial trusted owner(s). The first authenticated request from each configured identity provisions its owner record in D1. After setup, remove bootstrap entries if you no longer need automatic owner provisioning; existing owner records remain active.
5. Configure `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` as Worker secrets—not `vars` in `wrangler.jsonc`. From `apps/api`, run `pnpm exec wrangler secret put R2_ACCESS_KEY_ID` and `pnpm exec wrangler secret put R2_SECRET_ACCESS_KEY` and `pnpm exec wrangler secret put RATE_LIMIT_SECRET`. For local development, set these values in `apps/api/.env`. Generate a random secret of at least 32 bytes and keep it private; it is used to HMAC rate-limit identifiers. If any R2 credentials were previously committed, revoke and rotate them immediately.
6. Configure the R2 bucket CORS policy to allow the admin origin and local development origin, `PUT`, and the `Content-Type` request header. The browser uploads directly to R2 using short-lived S3-compatible presigned URLs.
7. Set `NEXT_PUBLIC_API_BASE_URL` in `apps/admin/.env` to the Worker API URL.
8. Set `PUBLIC_API_BASE_URL` in `apps/website/.env` to the Worker API URL. The public website uses it at runtime for published CMS content, public events and API-backed public forms. The static website can still be served as files, but those API-backed experiences require the Worker to be available.
9. Take an encrypted backup, inspect and apply D1 migrations in order using the commands in [CMS and media setup](docs/CMS_AND_MEDIA.md), deploy the API, build and deploy the website, and configure Cloudflare Access for the deployed admin/API. Verify actual staff and public workflows against the deployed resources.
10. Check the Worker readiness endpoint at `/api/ready`; it returns HTTP 200 only when the staff migration, D1, active/bootstrap owner, R2 binding, Access configuration, R2 signing credentials, 32-byte `RATE_LIMIT_SECRET` and HTTPS API CORS allowlist are ready. R2 bucket CORS must still be verified with a real browser upload. `/api/health` remains a liveness check.

```bash
pnpm --filter @get-connected/api deploy
pnpm --filter @get-connected/website build
# If deploying the static site to Cloudflare Pages:
pnpm --filter @get-connected/api exec wrangler pages deploy ../website/dist --project-name YOUR_PAGES_PROJECT
```

The website package intentionally has no `deploy` script; the Pages command above is the Cloudflare Pages deployment option and requires the actual Pages project name. The Next.js admin hosting target is not configured in this repository; deploy it to the selected Next.js host, set `NEXT_PUBLIC_API_BASE_URL`, and protect the full admin hostname with Cloudflare Access.

See [production smoke tests](docs/PRODUCTION_SMOKE_TESTS.md) for post-deployment API and website checks, and [the backup and restore runbook](docs/BACKUPS_AND_RESTORE.md) for encrypted D1/R2 snapshots and recovery procedures.

See [CMS and media setup](docs/CMS_AND_MEDIA.md) for content workflow, authentication, media security and migration commands. See [Enquiries](docs/ENQUIRIES.md) for public-form safeguards and [the staff guide](docs/ADMIN_GUIDE.md) for creating and managing content. Review [the launch scope](docs/LAUNCH_SCOPE.md) before release.

## Project docs
- [Project plan](docs/PROJECT_PLAN.md)
- [Animation guidelines](docs/ANIMATION_GUIDELINES.md)
- [Implementation status](docs/IMPLEMENTATION_STATUS.md)
- [Launch scope and acceptance checklist](docs/LAUNCH_SCOPE.md)
- [Admin staff guide](docs/ADMIN_GUIDE.md)
- [Enquiry workflow](docs/ENQUIRIES.md)

Replace provisional copy and temporary stock imagery with approved Get Connected materials before launch.
