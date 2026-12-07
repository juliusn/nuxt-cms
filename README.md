# Nuxt-CMS

A simple CMS built with Nuxt and PostgreSQL.

## Requirements

- Node.js 24.15+ (24.x) and pnpm 12.15.0.
- A PostgreSQL database.
- A GitHub account for OAuth sign-in.
- Persistent storage for uploaded images (local default: `.data/blob`).

## Installation

1. Install dependencies and create your local configuration:

   ```sh
   pnpm install
   cp .env.example .env
   ```

2. [Register a GitHub OAuth app](https://github.com/settings/applications/new). For local development, set **Homepage URL** to `http://localhost:3000` and **Authorization callback URL** to `http://localhost:3000/auth/github`. Use your public HTTPS URL in production.
3. Fill in `.env` using the variables below. Generate separate values for `NUXT_APP_SECRET` and `NUXT_AUTH_SETUP_SECRET` by running `openssl rand -base64 32` twice.
4. Apply migrations and start the development server:

   ```sh
   pnpm exec drizzle-kit migrate
   pnpm dev
   ```

## Environment variables

| Variable                          | Purpose                                                                                                                               |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                    | PostgreSQL connection string.                                                                                                         |
| `DATABASE_URL_UNPOOLED`           | Optional direct PostgreSQL connection for migrations; defaults to `DATABASE_URL`. Use Neon's pooled URL for application traffic.       |
| `AWS_ENDPOINT_URL_S3`             | Neon Object Storage endpoint. When set, uploaded images use the private `media` bucket instead of local storage.                      |
| `AWS_REGION`                     | Neon storage region; required when the storage endpoint is set.                                                                       |
| `AWS_ACCESS_KEY_ID`              | Neon storage access key ID; required when the storage endpoint is set.                                                                |
| `AWS_SECRET_ACCESS_KEY`          | Neon storage secret access key; required when the storage endpoint is set.                                                            |
| `NUXT_APP_SECRET`                 | Persistent session encryption key, at least 32 characters. Required in production; generated automatically in development if omitted. |
| `NUXT_AUTH_SETUP_SECRET`          | Initial admin setup password, at least 32 characters. Can be removed after setup.                                                     |
| `NUXT_OAUTH_GITHUB_CLIENT_ID`     | Client ID from your GitHub OAuth app.                                                                                                 |
| `NUXT_OAUTH_GITHUB_CLIENT_SECRET` | Client secret generated in your GitHub OAuth app.                                                                                     |
| `NUXT_OAUTH_GITHUB_REDIRECT_URL`  | Optional explicit callback URL, useful behind a reverse proxy. Must end in `/auth/github`.                                            |

## Initial setup

Open `/admin`, enter the value of `NUXT_AUTH_SETUP_SECRET`, then sign in with GitHub to link your admin account. Initial setup closes once the account is linked. Keep `NUXT_APP_SECRET` unchanged across deployments.

For production, run `pnpm build`, supply environment variables through your host, and start with `node .output/server/index.mjs`. Serve over HTTPS and keep uploaded image storage persistent.

## Neon and Vercel

`neon.ts` declares the private `media` bucket. The ignored `.neon` file links this checkout to a Neon project and branch. With the Neon CLI authenticated, run:

```sh
neon config plan
neon deploy
pnpm exec drizzle-kit migrate
```

`neon deploy` provisions the declared services and pulls their credentials into `.env` (or `.env.local` if no `.env` exists). The existing GitHub OAuth and session configuration is preserved. If using `.env.local`, pass `--dotenv .env.local` to Nuxt commands and set `DOTENV_CONFIG_PATH=.env.local` for Drizzle commands.

For Vercel, add `DATABASE_URL`, the four `AWS_*` storage variables, and the `NUXT_*` authentication variables from the table above in the project environment settings before building. Use a separate production GitHub OAuth app with callback `https://your-domain/auth/github`. Redeploy after changing variables. Database migrations run separately using `DATABASE_URL_UNPOOLED`; they do not run during the Vercel build.

The storage keys remain private to the server. Images are served publicly through `/api/media/:id`. Without Neon storage variables, development uses `.data/blob`. Existing local database content and images are not automatically copied to Neon.

Storage configuration is read from the server's environment at runtime. Keep the four `AWS_*` variables configured for the Vercel Production environment; they can remain Secrets. `vercel pull` cannot retrieve Secret values and may write `[SENSITIVE]` placeholders, so storage credentials must not be embedded through `nuxt.config.ts` during a prebuilt CI build. NuxtHub's configured filesystem driver is only the local fallback; `server/utils/blob-storage.ts` selects its S3 driver at runtime. On Vercel, a missing or invalid storage configuration fails explicitly instead of falling back to local files.
