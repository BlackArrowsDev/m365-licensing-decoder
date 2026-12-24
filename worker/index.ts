import { parseCatalog } from "../lib/catalog";
import { handleApiRequest } from "./api";
import { CATALOG_SOURCES } from "./catalogSources";
import { handleMcpRequest } from "./mcpHandler";

interface Env {
  /** Static export of the Next.js app (`out/`), bound in wrangler.jsonc. */
  ASSETS: Fetcher;
}

/** Parsed once per isolate and reused across requests. */
const catalog = parseCatalog(CATALOG_SOURCES);

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/mcp") return handleMcpRequest(request, catalog);
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return handleApiRequest(request, catalog);
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
