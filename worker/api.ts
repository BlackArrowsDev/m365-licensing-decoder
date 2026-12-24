import type { Catalog } from "../lib/catalog";
import { comparePlans } from "../lib/catalogComparison";
import {
  CatalogQueryError,
  catalogInfo,
  getPlan,
  listPlans,
  searchFeatures,
} from "../lib/catalogQueries";

/** Public, read-only data: any origin may call it (browser-based AI tools included). */
export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
} as const;

const API_INDEX = {
  name: "Microsoft Licensing Decoder API",
  endpoints: {
    "GET /api/catalog": "Data date, pricing sources, plan ids, categories, tiers",
    "GET /api/plans": "All plans with prices",
    "GET /api/plans/{id}?category={category}": "One plan's features",
    "GET /api/compare?from={id}&to={id}&includeUnchanged=true": "Feature changes between two plans",
    "GET /api/features?q={text}": "Which plans include a feature",
    "POST /mcp": "Model Context Protocol endpoint (Streamable HTTP) for AI clients",
  },
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      ...CORS_HEADERS,
    },
  });
}

/** Routes GET /api/* requests to catalog queries. */
export function handleApiRequest(request: Request, catalog: Catalog): Response {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);

  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const query = url.searchParams;

  try {
    if (path === "/api") return json(API_INDEX);
    if (path === "/api/catalog") return json(catalogInfo(catalog));
    if (path === "/api/plans") return json(listPlans(catalog));
    if (path.startsWith("/api/plans/")) {
      const id = decodeURIComponent(path.slice("/api/plans/".length));
      return json(getPlan(catalog, id, query.get("category") ?? undefined));
    }
    if (path === "/api/compare") {
      return json(
        comparePlans(catalog, query.get("from") ?? "", query.get("to") ?? "", {
          includeUnchanged: query.get("includeUnchanged") === "true",
        }),
      );
    }
    if (path === "/api/features") return json(searchFeatures(catalog, query.get("q") ?? ""));
    return json({ error: "Not found", see: "/api" }, 404);
  } catch (error) {
    if (error instanceof CatalogQueryError) return json({ error: error.message }, 400);
    throw error;
  }
}
