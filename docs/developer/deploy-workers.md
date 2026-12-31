# Deploy to Cloudflare Workers

One Worker serves the whole project: the static Next.js export from `out/`, plus `/api/*` and `/mcp`. Configuration lives in [`wrangler.jsonc`](../../wrangler.jsonc).

```mermaid
graph LR
    B[npm run build] -->|out/| W[wrangler deploy]
    D[data/*.yaml] -->|bundled as text| W
    W --> CF[Cloudflare Worker]
    CF -->|/api, /mcp| H[worker/index.ts]
    CF -->|everything else| A[Static assets]
```

## Prerequisites

- The Node version in [`.nvmrc`](../../.nvmrc) and `npm ci`
- A Cloudflare account (the free plan is enough)

## Deploy from your machine

```bash
npx wrangler login     # once per machine, opens a browser
npm run deploy         # next build && wrangler deploy
```

Wrangler prints the `*.workers.dev` URL. Rename the Worker by changing `name` in `wrangler.jsonc`.

For CI or a headless machine, set `CLOUDFLARE_API_TOKEN` (a token with the **Edit Cloudflare Workers** template) and `CLOUDFLARE_ACCOUNT_ID` instead of logging in.

## Deploy on every push (optional)

Cloudflare dashboard → Workers & Pages → **Create** → **Import a repository**. Pick your fork and set:

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Pushes to other branches, including pull requests, build a [Preview](https://developers.cloudflare.com/workers/previews/) with `npx wrangler preview`. That command needs the `previews` block in `wrangler.jsonc`. The block is empty because the Worker has no vars or secrets. If you add any, copy Preview-safe values into `previews`, because Previews don't inherit top-level `vars`.

## Custom domain

Add a route in `wrangler.jsonc` (the zone must be on your Cloudflare account):

```jsonc
"routes": [{ "pattern": "licensing.example.com", "custom_domain": true }]
```

## Local preview

```bash
npm run preview        # next build && wrangler dev → http://localhost:8787
```

`npm run dev` (Next.js on :3000) is faster for UI work but does not serve `/api` or `/mcp`.

## How routing works

- `run_worker_first` sends `/api`, `/api/*` and `/mcp` to `worker/index.ts`. Every other path goes straight to the static assets without invoking the Worker.
- `public/_redirects` holds legacy redirects (for example `/plan-visualizer` → `/visualize`). Workers static assets apply this file.
- Unknown paths get the exported `404.html` (`not_found_handling: "404-page"`).
- The `Text` rule bundles `data/**/*.yaml` into the Worker. The catalog is parsed once per isolate.

## Configuration

| Variable | Where | Purpose |
|----------|-------|---------|
| `NEXT_PUBLIC_REPO_URL` | Build environment | Repository that **Report an issue** opens; defaults to the upstream repo |
| `NEXT_PUBLIC_REPORT_EMAIL` | Build environment | Optional. Adds "Send by email" to the report dialog; unset means no email option |

Locally these go in `.env.local`. If Cloudflare builds on push, set them under the Worker's **Settings → Build → Build variables and secrets** instead, because `.env.local` is not committed.

There are no runtime secrets.
