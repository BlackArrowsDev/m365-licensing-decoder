# Current Documentation & LTS Versions

Never generate code based on stale knowledge. Always verify against live documentation
and use actively supported software versions.

## Context7 MCP — Mandatory Documentation Lookup

Before writing or modifying code that uses any library, framework, SDK, API, or CLI tool,
**you must query the Context7 MCP server** to retrieve current documentation.

> Note: this rule assumes the Context7 MCP server is configured in Claude Code
> (`claude mcp add`). If it is not available, use the fallback in the Enforcement
> section below.

### When to Look Up Docs

| Situation | Action |
|---|---|
| Adding a new dependency | Look up its API, configuration, and best practices |
| Using an existing dependency's API | Verify current syntax and recommended patterns |
| Configuring a framework (e.g. Next.js, Tailwind) | Confirm the config format hasn't changed |
| Writing integration code (e.g. auth, database) | Check for recommended approaches and security notes |
| Upgrading or migrating a dependency | Look up migration guides and breaking changes |
| Choosing between approaches | Look up what the framework documentation recommends |

### What to Look Up

1. **API surface** — Confirm method signatures, options, and return types.
2. **Recommended patterns** — Use the approach the framework docs endorse, not legacy patterns.
3. **Deprecations and alternatives** — If a feature is deprecated, use the documented replacement.
4. **Configuration** — Verify config file format, required fields, and defaults.
5. **Edge cases and caveats** — Check for known limitations or gotchas documented by the maintainers.

### How to Look Up

Use the Context7 MCP server tools:

1. `resolve-library-id` — Resolve the library/framework name to a Context7-compatible ID.
2. `get-library-docs` — Fetch the relevant documentation using the resolved ID.

Do this **before** generating code, not after. If the docs reveal a better approach than
what you had in mind, use the documented approach.

## LTS and Version Policy

- **Always target the current LTS or stable release** of any runtime, framework, or library.
- Never default to outdated major versions (e.g. don't use Node 16 when Node 22 LTS exists).
- When creating a new project or adding dependencies, look up the latest LTS/stable version.
- When specifying versions in config (`.nvmrc`, `engines`, `Dockerfile`), use current LTS.

### Version Lookup Checklist

| Software | Verify |
|---|---|
| Node.js | Current LTS release line |
| TypeScript | Latest stable version |
| Frameworks (Next.js, React, etc.) | Latest stable release |
| Databases (Postgres, Redis, etc.) | Current supported version |
| Cloud SDKs (AWS, Azure, GCP) | Latest SDK version |
| Docker base images | Current LTS or slim tags |

### What "Current" Means

- **LTS** — Long-Term Support release, actively maintained with security patches.
- **Stable** — Latest non-pre-release version for tools without an LTS model.
- **Never** use release candidates, alpha, beta, or nightly builds in production code
  unless the user explicitly requests it.

## Enforcement

- If you skip the documentation lookup, you risk generating code with deprecated APIs,
  insecure patterns, or outdated syntax. This rule is not optional.
- If Context7 is unavailable, fall back to web search for official documentation.
  Never rely solely on training data for framework-specific code.
