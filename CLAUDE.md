# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault is a platform for playing games online and competing for the highest score. The README is in Spanish.

The code is still the `create-next-app` starter: no games, scoring, persistence or auth exist yet.

## Workflow: Spec Driven Design

Features are defined before they are coded, following the practices at https://github.com/Klerith/fernando-skills:

1. `/spec` writes a spec into `specs/`.
2. The user marks it `Approved`. The agent never changes that status.
3. `/spec-impl NN-slug` implements it on a branch named `spec-NN-slug`.

Both commands are started by the user.

## Commands

```bash
npm run dev      # dev server on http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint (flat config, eslint.config.mjs)

npx next typegen && npx tsc --noEmit   # type check; typegen creates PageProps/LayoutProps
```

No test framework is configured, so there is no test command.

## Skills

Use always /frontend-design for designing user interfaces.

## Architecture

Next.js 16 App Router, React 19, TypeScript strict. Code lives in `app/` at the repo root (no `src/`), and `@/*` resolves from the root.

Settings in `next.config.ts` that change how code must be written:

- `cacheComponents: true`: data fetching is dynamic by default, and caching is opt-in with `use cache`, `cacheLife` and `cacheTag`. Pages prerender a static shell and stream dynamic content. The `runtime` segment config is not supported. Client-side navigation keeps previous routes mounted but hidden (React `<Activity>`), so component state survives leaving a page and effects are cleaned up and re-run. Game loops, timers, audio and input listeners must stop and restart correctly under this.
- `partialPrefetching: true`: links prefetch one shared shell per route. Content that depends on `params` or `searchParams` resolves after navigation unless the link sets `prefetch={true}`.

Tailwind CSS v4 runs through the `@tailwindcss/turbopack` loader configured in `next.config.ts`. There is no PostCSS config and no `tailwind.config.*`; theme tokens are declared with `@theme` in `app/globals.css`.
