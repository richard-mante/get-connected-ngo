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
- `apps/api/.env` — Worker local variables and credentials, including `ALLOWED_ORIGINS`, `ADMIN_ORIGINS` and a 32-byte minimum `RATE_LIMIT_SECRET`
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
2. Host the admin and API on the same registrable domain (for example, `admin.example.org` and `api.example.org`) so browser cookie policies do not block the session. Configure `ALLOWED_ORIGINS` with the exact admin and public-site origins; configure `ADMIN_ORIGINS` with only the admin origin. Do not use wildcard origins.
3. Set `ADMIN_BOOTSTRAP_EMAILS` to the exact initial owner email address.
4. Configure Worker secrets (never commit them): `ADMIN_BOOTSTRAP_TOKEN`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` and `RATE_LIMIT_SECRET`. The bootstrap token and rate-limit secret must each contain at least 32 random bytes. Use `wrangler secret put SECRET_NAME` from `apps/api`.
5. Configure the R2 bucket CORS policy to allow the admin origin and local development origin, `PUT`, and the `Content-Type` request header. The browser uploads directly to R2 using short-lived S3-compatible presigned URLs.
6. Set `NEXT_PUBLIC_API_BASE_URL` in `apps/admin/.env` to the Worker API URL and `PUBLIC_API_BASE_URL` in `apps/website/.env` to the Worker API URL.
7. Take an encrypted backup, inspect and apply D1 migrations in order using the commands in [CMS and media setup](docs/CMS_AND_MEDIA.md), then deploy the API.
8. Build and deploy the website and deploy the Next.js admin to a compatible host. The Next.js admin hosting target is not configured in this repository.
9. Open the admin `/setup` route and create the first owner account using the allowlisted email, bootstrap token and a password of at least 12 characters. After successful setup, remove the `ADMIN_BOOTSTRAP_TOKEN` secret; the API remains ready once the active owner account exists.
10. Sign in at `/login`. The owner can invite staff from **Staff access**; copy each one-time invitation URL and send it privately. The recipient sets their own password. Email delivery is not configured.
11. Verify actual staff and public workflows against the deployed resources. Check the Worker readiness endpoint at `/api/ready`; it verifies D1, an active owner with a password, R2, signing credentials, rate limiting and HTTPS CORS configuration. R2 bucket CORS must still be verified with a real browser upload.

```bash
pnpm --filter @get-connected/api deploy
pnpm --filter @get-connected/website build
# If deploying the static site to Cloudflare Pages:
pnpm --filter @get-connected/api exec wrangler pages deploy ../website/dist --project-name YOUR_PAGES_PROJECT
```

The website package intentionally has no `deploy` script; the Pages command above is the Cloudflare Pages deployment option and requires the actual Pages project name. The Next.js admin hosting target is not configured in this repository; deploy it to the selected Next.js host and set `NEXT_PUBLIC_API_BASE_URL`.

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
