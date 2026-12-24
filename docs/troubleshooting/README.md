# Troubleshooting Guide

Diagnose and resolve common issues. Entries are organized by symptom for quick searching.

**Note:** The app is a static Next.js site plus a small read-only Cloudflare Worker (`/api`, `/mcp`). There is no database.

## Contents

| Symptom | Quick Link |
|---------|------------|
| [App won't start](#app-wont-start) | Startup failures |
| [Tests failing](#tests-failing) | Test suite issues |
| [`validate-data` / YAML errors](#validate-data--yaml-errors) | Plan data validation after editing `data/` |
| [Risk banner says HIGH and low risk](#risk-banner-says-high-and-low-risk) | Research overlay vs V1 heuristic copy |
| [Comparison overlays clip / savings chip overflows](./comparison-overlay-clip.md) | Sticky table body scrollport vs tooltips |
| [Report an issue opens nothing / wrong repo](./report-issue.md) | Popup blocked or `NEXT_PUBLIC_REPO_URL` unset at build |
| [MCP client cannot connect](#mcp-client-cannot-connect) | `/mcp` errors, 406, localhost from hosted apps |

## How to Use This Guide

Each entry follows the same structure:

1. **Symptom** — What you observe (error message, behavior).
2. **Diagnosis** — How to identify the root cause.
3. **Fix** — Steps to resolve.
4. **Prevention** — How to avoid this in the future.

---

## `validate-data` / YAML errors

### Symptom

`npm run validate-data` exits with code `1` and prints lines like `invalid category`, `invalid tier`, or `duplicate feature`.

### Diagnosis

You edited `data/plans/*.yaml` (or related files) and broke a reference: every feature `category` must exist in `data/categories.yaml`, every `tier` in `data/tiers.yaml`, every plan `family` in `data/families.yaml`. Feature `id` values must be unique within a plan.

If the error says the feature works in one direction only, an `asymmetric: true` row was collapsed to a plain included / not-included or bare-tier value. Restore the qualification in `limits.note` and do not mark it `not-included`.

### Fix

1. Read the exact error lines from the script output.
2. Add missing category/tier rows **or** fix typos in the plan file.
3. Re-run `npm run validate-data` until you see `Validated N plans. All OK.`

### Prevention

Run **`make validate-data`** before every commit that touches `data/`. See [Data & MCP handbook](../developer/data-and-mcp-handbook.md).

---

## Risk banner says HIGH and low risk

### Symptom

The Risk of change card shows `RISK OF CHANGE · HIGH` (or another forced band) while the body still says the transition is low risk. Seen historically on Business Premium > E3.

### Diagnosis

`assessMigrationRisk` builds a V1 heuristic message from diff counts. `applyResearchRiskOverlay` then may force a higher band via `data/transition-advisories.yaml` `riskOverlays`. If overlay copy is concatenated with the heuristic sentence instead of replacing it, the label and body disagree.

### Fix

1. Put the full banner sentence in the overlay `messagePrefix` field (it replaces the heuristic message).
2. Affirm the same band the overlay forces (e.g. "High risk until…").
3. Confirm with `applyResearchRiskOverlay` tests for that plan pair.

### Prevention

Never append overlay copy to the V1 message. Keep risk band, score floor, and banner copy aligned in the same `riskOverlays` entry. See [ADR-001](../architecture/adr-001-migration-risk-score.md).

---

## MCP client cannot connect

### Symptom

An AI client reports it cannot reach the server, or `curl` to `/mcp` returns `406 Not Acceptable` or `405 Method Not Allowed`.

### Diagnosis

- **406:** the request's `Accept` header must list both `application/json` and `text/event-stream` (MCP Streamable HTTP rule). Real MCP clients send this, but hand-written `curl` calls often do not.
- **405 on GET:** expected. The server is stateless and has no server-to-client event stream. Clients fall back to POST.
- **Hosted app (claude.ai, ChatGPT) cannot connect to `localhost`:** hosted apps call from their own servers. Deploy first (`npm run deploy`).
- **404:** `npm run dev` (Next.js on :3000) does not serve `/mcp`. Use `npm run preview` (:8787).

### Fix

Use the URL printed by `npm run deploy` (or `http://localhost:8787/mcp` with `npm run preview`), and test with `npx @modelcontextprotocol/inspector`. See [ai-clients.md](../developer/ai-clients.md).

### Prevention

Keep `/mcp` in `run_worker_first` in `wrangler.jsonc`. `__tests__/worker/mcpHandler.test.ts` covers the handshake and tool calls.

---

## Tests Failing

### Symptom

Test suite fails locally but passed in CI (or vice versa).

### Diagnosis

```bash
# Run tests with verbose output
npm test -- --verbose

# Run a single failing test in isolation
npm test -- --testPathPattern="<test-file>"

# Check for test pollution (order-dependent failures)
npm test -- --randomize
```

### Fix

1. Ensure test environment config is correct (check `NODE_ENV=test`).
2. Look for shared mutable state between tests — each test must be independent.
3. Check for missing mocks — external services should be mocked in tests.
4. Verify the test database is clean: run migrations and seed fresh.

### Prevention

- Follow TDD discipline: tests are isolated, fast, and deterministic.
- Run the full suite before pushing.

---

## Environment Variable Issues

### Symptom

Application throws `Error: <VARIABLE> is required` or behaves unexpectedly.

### Diagnosis

```bash
# List all env vars the app sees
node -e "require('dotenv').config(); Object.keys(process.env).sort().forEach(k => console.log(k))"

# Diff your .env against the template
diff .env .env.example
```

### Fix

1. Compare `.env` against `.env.example` — add any missing variables.
2. Check for typos in variable names.
3. Ensure no trailing whitespace or quotes around values.

### Prevention

- When adding a new env var, update `.env.example` in the same commit.
- Add startup validation that fails fast on missing required config.

---

## Adding New Entries

When you encounter and resolve a non-trivial issue:

1. Create a new section or file in this directory.
2. Follow the **Symptom / Diagnosis / Fix / Prevention** format.
3. Include the exact error message for searchability.
4. Link to relevant architecture docs if the issue involves system design.
