// @vitest-environment node
import { describe, it, expect } from "vitest";
import { parseCatalog } from "@/lib/catalog";
import { loadCatalogSources } from "@/lib/plans";
import { MAX_SEARCH_QUERY_LENGTH } from "@/lib/catalogQueries";
import { handleApiRequest } from "@/worker/api";

const catalog = parseCatalog(loadCatalogSources());

function get(path: string, method = "GET") {
  return handleApiRequest(new Request(`https://decoder.test${path}`, { method }), catalog);
}

describe("handleApiRequest", () => {
  it("should describe its endpoints at /api", async () => {
    const response = get("/api");
    expect(response.status).toBe(200);
    expect((await response.json()).endpoints).toHaveProperty("GET /api/plans");
  });

  it("should allow any origin to read the data", () => {
    expect(get("/api/plans").headers.get("Access-Control-Allow-Origin")).toBe("*");
  });

  it("should answer a CORS preflight without a body", () => {
    expect(get("/api/plans", "OPTIONS").status).toBe(204);
  });

  it("should return one plan's features filtered by category", async () => {
    const body = await get("/api/plans/e3?category=email").json();
    expect(body.id).toBe("e3");
    expect(body.features.every((f: { category: string }) => f.category === "email")).toBe(true);
  });

  it("should compare two plans from query parameters", async () => {
    const body = await get("/api/compare?from=e3&to=e5").json();
    expect(body.from.id).toBe("e3");
    expect(body.to.id).toBe("e5");
    expect(Array.isArray(body.changes)).toBe(true);
  });

  it("should return 400 with a helpful message for an unknown plan", async () => {
    const response = get("/api/compare?from=e3&to=e9");
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/Known plan ids/);
  });

  it("should search features by text", async () => {
    const body = await get("/api/features?q=autopilot").json();
    expect(body[0].plans.length).toBeGreaterThan(0);
  });

  it("should reject writes and unknown paths", () => {
    expect(get("/api/plans", "POST").status).toBe(405);
    expect(get("/api/nope").status).toBe(404);
  });

  it("should reject an overlong search query with a 400", async () => {
    const response = get(`/api/features?q=${"a".repeat(MAX_SEARCH_QUERY_LENGTH + 1)}`);
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/at most/);
  });
});
