# Microsoft Licensing Decoder

Compare Microsoft 365 plans and see exactly what changes when you move users from one license to another: features gained and lost, limits, price difference, and a plain-language risk summary.

**Live demo:** [licensingdecoder.app](https://licensingdecoder.app)

It ships as one **Cloudflare Worker** that serves:

- **The web app**: a static Next.js site (compare, license advisor, plan-to-plan migration pages).
- **A JSON API** at `/api`, which answers from the same licensing data.
- **An MCP server** at `/mcp`, so Claude, ChatGPT, Cursor, VS Code or any other MCP-capable AI client can answer licensing questions from the catalog.

All licensing data lives as YAML in [`data/`](data/). Nothing is called at runtime: no Microsoft Graph, no database, no login.

> **Not licensing advice.** The catalog is researched and cited, but Microsoft changes terms and prices. Check the `lastUpdated` date (`/api/catalog`) and confirm with Microsoft or your licensing partner before you buy.

## Quick start

You need the Node.js LTS version pinned in [`.nvmrc`](.nvmrc), and npm. `make` checks that you're on it.

```bash
git clone https://github.com/BlackArrowsDev/m365-licensing-decoder.git
cd m365-licensing-decoder
nvm install && nvm use   # or install the .nvmrc version any way you like
npm ci
npm run dev              # web app only, http://localhost:3000
```

To run the full Worker locally (site, API and MCP together):

```bash
npm run preview          # next build && wrangler dev → http://localhost:8787
curl "http://localhost:8787/api/compare?from=business-premium&to=e3"
```

No Cloudflare account is needed for local development.

## Deploy your own (about 5 minutes)

1. Create a free [Cloudflare account](https://dash.cloudflare.com/sign-up).
2. `npx wrangler login`
3. `npm run deploy`

Wrangler prints your URL, for example `https://microsoft-licensing-decoder.<you>.workers.dev`. Change the Worker name in [`wrangler.jsonc`](wrangler.jsonc). See the [deploy guide](docs/developer/deploy-workers.md) for custom domains and Git-connected builds.

Running a public copy? Please:

- Give it your own name and branding, so nobody mistakes it for this project's site. The MIT license covers the code, not the project's name.
- Point "Report an issue" at your own repository with `NEXT_PUBLIC_REPO_URL`, and optionally add an email fallback with `NEXT_PUBLIC_REPORT_EMAIL` (see [`.env.local.example`](.env.local.example)).
- Keep the license and copyright notice.

## Use it from your AI

Point any MCP client at `https://<your-worker>/mcp` (or `http://localhost:8787/mcp` locally). For example, with Claude Code:

```bash
claude mcp add --transport http licensing-decoder https://<your-worker>/mcp
```

Then ask: *"What would our users lose moving from Microsoft 365 E5 to E3?"*

| Tool | What it answers |
|------|-----------------|
| `catalog_info` | Data date, pricing sources, plan ids, categories |
| `list_plans` | Every plan with seat cap and prices |
| `get_plan` | One plan's features, optionally for one category |
| `compare_plans` | Gains, losses, impact notes, price delta and guidance for a move |
| `search_features` | Which plans include a capability |

Setup for Claude Desktop, ChatGPT, Cursor, VS Code and others: **[docs/developer/ai-clients.md](docs/developer/ai-clients.md)**.

## Make it yours: themes from DESIGN.md

Restyle your fork with any `DESIGN.md` design-system file, such as one from the **[Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md)** collection by VoltAgent, or one you write:

```bash
npm run theme -- ../awesome-design-md/design-md/<name>   # writes app/theme.css and app/themeFonts.ts
npm run theme -- --reset                                 # default look
```

The whole interface follows the design: palette, fonts (loaded from Google Fonts, with open lookalikes for proprietary brand fonts), the page header, cards, buttons, identity marks and headline type. See the [theming guide](docs/developer/theming.md), including what you may and may not commit from third-party design files.

## Plans covered

Microsoft 365 Business Basic, Standard and Premium; Office 365 E1; Microsoft 365 E3 and E5; Microsoft 365 F1 and F3. Commercial list prices in USD for annual upfront, annual billed monthly, and month-to-month terms.

## Project layout

| Path | What lives there |
|------|------------------|
| `data/` | The licensing catalog (plans, features, tiers, impacts, transition guidance) |
| `docs/research/` | Research notes the catalog is built from |
| `app/`, `components/` | Next.js web app |
| `lib/` | Framework-free logic shared by the app and the Worker (diff engine, catalog queries) |
| `worker/` | Cloudflare Worker entry, JSON API and MCP server |
| `__tests__/` | Vitest suites |
| `scripts/` | Data validation |

## Contributing

Corrections to licensing data are the most valuable contribution. Use **Report an issue** in the app, which opens a prefilled GitHub issue, or open a pull request. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

`make ci` runs lint, typecheck, tests, data validation and the build. Dependency updates arrive as pull requests from Renovate; see [keeping dependencies current](docs/developer/dependency-updates.md).

## Documentation

| Doc | For |
|-----|-----|
| [Documentation index](docs/README.md) | Map of everything under `docs/` |
| [Developer guide](docs/developer/README.md) | Setup, commands, tests, layout |
| [Deploy to Cloudflare Workers](docs/developer/deploy-workers.md) | Your own deployment |
| [Connect an AI client](docs/developer/ai-clients.md) | MCP and API usage |
| [Data handbook](docs/developer/data-and-mcp-handbook.md) | Editing and validating plan YAML |
| [Theming with DESIGN.md](docs/developer/theming.md) | Rebranding your fork |
| [Architecture](docs/architecture/README.md) | How the pieces fit |

## Acknowledgements

- Theming uses the DESIGN.md format and builds on the **[Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md)** collection by **[VoltAgent](https://github.com/VoltAgent)** (MIT), with design analyses from [getdesign.md](https://getdesign.md). No third-party DESIGN.md files are included in this repository.

## License

[MIT](LICENSE). Microsoft, Microsoft 365 and related product names are trademarks of Microsoft Corporation. This project is not affiliated with or endorsed by Microsoft.
