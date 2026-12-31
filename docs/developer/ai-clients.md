# Connect an AI client

The Worker exposes the licensing catalog two ways:

| Endpoint | Protocol | Use it from |
|----------|----------|-------------|
| `/mcp` | [Model Context Protocol](https://modelcontextprotocol.io), Streamable HTTP, no auth | Any MCP-capable AI app or agent |
| `/api/*` | Plain JSON over GET | Scripts, custom GPTs/actions, anything that can call a URL |

Both are read-only and answer from the YAML in `data/` that was bundled when the Worker was deployed.

You don't need to deploy anything to use it. A public instance runs at `https://licensingdecoder.app`, so its MCP server is `https://licensingdecoder.app/mcp`. Deploy your own copy only if you want to change the data or run it on your own Cloudflare account; a fork has no access to the public instance.

Replace `https://<your-worker>` below with `https://licensingdecoder.app`, your deployed URL (`npm run deploy` prints it) or `http://localhost:8787` while `npm run preview` is running. Hosted apps such as claude.ai and ChatGPT cannot reach `localhost`; deploy first, or use a local client.

## MCP tools

| Tool | Arguments | Returns |
|------|-----------|---------|
| `catalog_info` | none | Data date, pricing sources, plan ids, families, categories, tiers |
| `list_plans` | none | Plans with seat cap and per-user monthly prices |
| `get_plan` | `plan_id`, optional `category` | Features with tier and limits |
| `compare_plans` | `from_plan_id`, `to_plan_id`, optional `include_unchanged` | Feature changes (lost first) with impact notes, price delta, transition guidance |
| `search_features` | `query` | Matching features and their tier in every plan |

The server sends instructions telling the model to quote the catalog date and to recommend confirming terms with Microsoft before purchase.

### Limits

The endpoint is public, so it caps what a caller can send:

- Request bodies over 64 KiB get `413 Request body too large.` before the MCP server reads them, even when `Content-Length` is missing or wrong.
- Plan and category ids are capped at 64 characters and search queries at 256. The tool schemas publish these as `maxLength`.

Error messages list the valid ids but don't repeat the caller's input.

## Client setup

### Claude Code

```bash
claude mcp add --transport http licensing-decoder https://<your-worker>/mcp
```

### Claude Desktop and claude.ai

Settings → Connectors → **Add custom connector**. Name it, paste `https://<your-worker>/mcp`, and leave authentication empty.

### ChatGPT

Turn on **developer mode** in ChatGPT's connector settings, then create a connector with URL `https://<your-worker>/mcp` and no authentication. Menu names change often; see OpenAI's help article on developer mode if they differ.

### Cursor

`~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (project):

```json
{
  "mcpServers": {
    "licensing-decoder": { "url": "https://<your-worker>/mcp" }
  }
}
```

### VS Code (GitHub Copilot agent mode)

`.vscode/mcp.json`:

```json
{
  "servers": {
    "licensing-decoder": { "type": "http", "url": "https://<your-worker>/mcp" }
  }
}
```

### Gemini CLI

`~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "licensing-decoder": { "httpUrl": "https://<your-worker>/mcp" }
  }
}
```

### Clients that only speak stdio

Bridge with [`mcp-remote`](https://www.npmjs.com/package/mcp-remote):

```json
{
  "mcpServers": {
    "licensing-decoder": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://<your-worker>/mcp"]
    }
  }
}
```

## Check that it works

```bash
npx @modelcontextprotocol/inspector
```

Choose transport **Streamable HTTP**, enter the `/mcp` URL, connect, and run `catalog_info`.

Or with curl:

```bash
curl -s https://<your-worker>/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_plans","arguments":{}}}'
```

## JSON API

| Request | Returns |
|---------|---------|
| `GET /api` | Endpoint list |
| `GET /api/catalog` | Same as `catalog_info` |
| `GET /api/plans` | Same as `list_plans` |
| `GET /api/plans/e3?category=identity` | Same as `get_plan` |
| `GET /api/compare?from=e5&to=e3&includeUnchanged=true` | Same as `compare_plans` |
| `GET /api/features?q=autopilot` | Same as `search_features` |

Errors come back as `400 {"error": "..."}` with the valid ids listed. The same length caps as MCP apply: 64 characters for ids, 256 for `q`. Responses allow any origin (CORS `*`) and are cacheable for five minutes.

## Example prompts

- "Which plans include Intune Autopilot, and what is the cheapest?"
- "We have 120 users on Business Premium. What changes if we move them to E3, and what does it cost per month?"
- "List everything security-related we lose going from E5 to E3, ordered by severity."

## Extending the server

Tools are registered in [`worker/mcpServer.ts`](../../worker/mcpServer.ts) and call pure functions in [`lib/catalogQueries.ts`](../../lib/catalogQueries.ts) and [`lib/catalogComparison.ts`](../../lib/catalogComparison.ts). Add the query to `lib/` with tests, then register the tool and add a case to `__tests__/worker/mcpHandler.test.ts`.
