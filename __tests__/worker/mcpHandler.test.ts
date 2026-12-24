// @vitest-environment node
import { describe, it, expect } from "vitest";
import { parseCatalog } from "@/lib/catalog";
import { loadCatalogSources } from "@/lib/plans";
import { handleMcpRequest } from "@/worker/mcpHandler";

const catalog = parseCatalog(loadCatalogSources());

async function rpc(method: string, params: Record<string, unknown> = {}) {
  const response = await handleMcpRequest(
    new Request("https://decoder.test/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "Mcp-Protocol-Version": "2025-06-18",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    }),
    catalog,
  );
  return { response, body: await response.json() };
}

describe("handleMcpRequest", () => {
  it("should complete the MCP initialize handshake", async () => {
    const { response, body } = await rpc("initialize", {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "test", version: "1.0.0" },
    });
    expect(response.status).toBe(200);
    expect(body.result.serverInfo.name).toBe("microsoft-licensing-decoder");
    expect(body.result.instructions).toMatch(/lastUpdated/);
  });

  it("should list the read-only catalog tools", async () => {
    const { body } = await rpc("tools/list");
    const names = body.result.tools.map((t: { name: string }) => t.name);
    expect(names).toEqual(
      expect.arrayContaining([
        "catalog_info",
        "list_plans",
        "get_plan",
        "compare_plans",
        "search_features",
      ]),
    );
    for (const tool of body.result.tools) {
      expect(tool.annotations.readOnlyHint).toBe(true);
    }
  });

  it("should compare plans through a tool call", async () => {
    const { body } = await rpc("tools/call", {
      name: "compare_plans",
      arguments: { from_plan_id: "business-premium", to_plan_id: "e3" },
    });
    const result = JSON.parse(body.result.content[0].text);
    expect(result.from.id).toBe("business-premium");
    expect(result.to.id).toBe("e3");
  });

  it("should return a tool error, not a crash, for an unknown plan", async () => {
    const { body } = await rpc("tools/call", {
      name: "get_plan",
      arguments: { plan_id: "e9" },
    });
    expect(body.result.isError).toBe(true);
    expect(body.result.content[0].text).toMatch(/Known plan ids/);
  });

  it("should add CORS headers so browser-based clients can connect", async () => {
    const { response } = await rpc("tools/list");
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });
});
