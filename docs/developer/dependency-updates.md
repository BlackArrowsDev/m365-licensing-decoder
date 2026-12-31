# Keeping dependencies current

[Renovate](https://docs.renovatebot.com/) keeps Node, npm packages and GitHub Actions up to date by opening pull requests. Its config is [`renovate.json`](../../renovate.json).

## Where versions live

Each version is written down once. Docs point at these files instead of repeating numbers.

| What | Source of truth | Read by |
|------|-----------------|---------|
| Node.js | [`.nvmrc`](../../.nvmrc) (full version, an LTS release) | `nvm`, `make check-node`, GitHub CI (`node-version-file`), Cloudflare Workers Builds |
| npm packages | `package.json` + `package-lock.json` | `npm ci` everywhere |
| GitHub Actions | `.github/workflows/*.yml` | GitHub |

`@types/node` tracks the `.nvmrc` major.

## What Renovate does

Renovate runs early on Monday mornings (UTC) and keeps at most 5 pull requests open.

| Update | Pull request | Merges itself? |
|--------|--------------|----------------|
| Test, lint and type tools, patch or minor (Vitest, jsdom, Testing Library, ESLint, TypeScript, `@types/*`, `tsx`, Worker types) | One grouped PR: "dev tooling (non-major)" | Yes, once CI passes |
| Node (`.nvmrc` + `@types/node`) | One "Node.js" PR, LTS (even) majors only | No |
| Next.js + `eslint-config-next` | One "Next.js" PR | No |
| Runtime packages (React, MCP SDK, zod, yaml, …), Tailwind, Wrangler | One PR each | No |
| Any major version | One PR each | No |
| ESLint and TypeScript majors (blocked) | Only after you tick them on the Dependency Dashboard | No |
| GitHub Actions | One grouped PR | No |
| Lock file refresh | Weekly "Lock file maintenance" PR | No |

npm releases are held for 3 days before Renovate proposes them, in case a release is pulled or compromised.

Renovate merges its own pull requests (`platformAutomerge: false`), so it only merges after every check passes, without needing branch protection rules. A merge to `main` deploys the site, which is why only tooling that doesn't ship to users merges itself.

The **Dependency Dashboard** issue lists every pending, scheduled and blocked update. Tick a box there to have Renovate open that update right away.

## Reviewing an update PR

1. Read the release notes Renovate puts in the PR body, especially for majors.
2. Wait for CI and the Cloudflare preview build.
3. For a Node major, check that [Cloudflare's build image](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/) can install that version. The preview build fails if it can't.
4. Merge one major at a time.

## Blocked majors

Some majors wait on other packages. These are known blocked as of 2026-12-31:

- **TypeScript 7**: `eslint-config-next` and `typescript-eslint` support TypeScript below 6.1.
- **ESLint 10**: the React, import and accessibility plugins that `eslint-config-next` uses declare ESLint 9 at most.

Renovate doesn't open PRs for these two on its own. They wait under **Pending Approval** on the Dependency Dashboard; tick one when upstream support lands to get its PR. When both are unblocked, remove the "Blocked majors" rule from `renovate.json`.

## Checking by hand

```bash
make check-node   # is the active Node the one in .nvmrc?
make outdated     # npm packages with newer versions
```

`make` runs `check-node` before every task, so a wrong Node version stops with a message instead of failing somewhere later. Run `nvm install && nvm use` to fix it.

## Setup (once per repository)

Install the [Renovate GitHub App](https://github.com/apps/renovate) and give it access to this repository. Renovate reads `renovate.json` from `main`.
