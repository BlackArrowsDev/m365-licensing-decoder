# ADR-005: One Worker serves the site, a JSON API and an MCP server

## Status

Accepted (2026-12-23)

## Context

The project was a static site on Cloudflare Pages behind Auth0, with a Pages Function that emailed issue reports through Resend and Turnstile, and Terraform managing Auth0 and Turnstile. To open-source it, a newcomer had to be able to run and deploy it without accounts or secrets, and query the licensing data from the AI tool of their choice.

## Decision

- Drop Auth0, Terraform, Resend and Turnstile. "Report an issue" opens a prefilled GitHub issue instead.
- Deploy as one **Cloudflare Worker** with static assets (`out/`) and a small script for `/api/*` and `/mcp`.
- Bundle `data/*.yaml` into the Worker as text and parse it with the same `lib/` code the build uses.
- Serve MCP over **stateless Streamable HTTP** with the official `@modelcontextprotocol/sdk` (`WebStandardStreamableHTTPServerTransport`, JSON responses), with no auth and read-only tools.

## Consequences

- `npm run deploy` is the whole deployment, with no secrets.
- Any MCP client (Claude, ChatGPT, Cursor, VS Code, Gemini CLI, …) can connect by URL. Anything else can use the JSON API.
- The endpoint is public and unauthenticated. Acceptable because the data is public and read-only. Add rate limiting or Cloudflare Access in front if a deployment needs it.
- Adding a plan file means adding one import in `worker/catalogSources.ts`. A test enforces it.
- Issue reports require a GitHub account.
