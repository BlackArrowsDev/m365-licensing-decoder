# Agent instructions — Microsoft Licensing Decoder

Read before changing anything. Detailed rules live in `.cursor/rules/` (Cursor) and
`.claude/rules/` (Claude Code); this file routes every agent to the right source.

| Work | Read first |
|---|---|
| Any UI, styling, color, typography or component change | `DESIGN.md` |
| Any user-facing words | `COPY-voice.md` |
| Licensing facts and plan data | `data/` is research-backed (`docs/research/`); never change it for a design task |
| Rebranding / `app/theme.css` / `app/themeFonts.ts` / `npm run theme` | `docs/developer/theming.md` (never commit third-party DESIGN.md files) |
| Node version, dependency upgrades, `renovate.json` | `docs/developer/dependency-updates.md` (versions live only in `.nvmrc` and `package.json`) |
| Worker, JSON API or MCP tools | `docs/developer/ai-clients.md`, `docs/architecture/adr-005-worker-api-mcp.md` |

Design in one paragraph: the default theme is Vercel-inspired (Geist, ink on near-white,
hairline borders, pill buttons), and any DESIGN.md can replace it, so components read
tokens and never hard-code a theme's look. Navigation is one sticky top nav with plain words (no
sidebar, no letter marks, no colored pills); comparison rows carry no colored side bar, and
status is never a mark. Line colors come only from `lib/lineIdentity.ts`. No raw hex outside `app/globals.css`. No gradients.

If a spec does not cover your case, stop and ask. Do not invent.
