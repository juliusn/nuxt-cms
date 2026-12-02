# Repository Guidelines

## Project Structure & Module Organization

- `app/` contains Nuxt pages, layouts, components, composables, and utilities. Components are grouped into `admin/`, `form/`, and `layout/`.
- `server/api/` and `server/routes/` define HTTP endpoints. Keep persistence and request helpers in `server/utils/`; database definitions live in `server/db/`.
- `shared/schemas/` contains Zod validation; `shared/types/` contains shared content types.
- `tests/` contains regression tests. `public/` holds static assets; `app/assets/css/main.css` defines global styles and spacing utilities.
- `drizzle/` contains generated SQL migrations and schema snapshots.

## Build, Test, and Development Commands

Use the pnpm version pinned in `package.json`. Follow `README.md` for prerequisites, environment variables, and initial setup.

- `pnpm install`: install dependencies and prepare Nuxt types.
- `pnpm dev`: start local development.
- `pnpm lint`: run ESLint, including Tailwind correctness checks.
- `pnpm typecheck`: check application, server, and shared TypeScript.
- `pnpm test`: run the regression suite.
- `pnpm build` / `pnpm preview`: create and preview the production build.
- `pnpm exec drizzle-kit generate` / `pnpm exec drizzle-kit migrate`: generate and apply schema migrations. Do not rewrite applied migrations.

## Coding Style & Naming Conventions

Use TypeScript and Vue `<script setup lang="ts">`. Follow `.editorconfig` and ESLint: two-space indentation, LF endings, single quotes, no semicolons, and no trailing commas.

Use PascalCase component filenames, camelCase `useSomething.ts` composables, and kebab-case route/helper filenames. API handlers include HTTP-method suffixes, such as `published.patch.ts`.

Prefer Nuxt UI and existing form/layout components. Share recurring styles without creating unnecessary abstractions. Use SSR-aware `useFetch` for initial reads and `$fetch` for mutations.

## Testing Guidelines

Tests use Node's `node:test` and `node:assert/strict`, with TypeScript loaded through `tsx`. Name files `tests/*.test.ts`. No coverage threshold is configured. Add focused regression tests for changed validation, authentication, and state logic; use isolated data for database checks. Run lint, type checking, and tests before submitting changes; build when runtime or bundling behavior changes.

## Commit & Pull Request Guidelines

All commit messages must follow Conventional Commits: `<type>[optional scope][!]: <description>`. Use an appropriate type, such as `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, or `ci`, and a short imperative description, for example `fix: validate page reorder requests`. Mark breaking changes with `!` or a `BREAKING CHANGE:` footer. Keep changes focused.

PRs should explain the problem, implementation, and verification; link relevant issues and include screenshots for visible UI changes. Identify schema or configuration changes explicitly.

## Security & Configuration

Keep secrets in `.env` or private deployment configuration; document placeholders in `.env.example`. Enforce authorization on the server, validate submitted content, and preserve image-reference and page-order integrity checks. Never commit credentials or generated `.nuxt/`, `.output/`, or `.data/` directories.
