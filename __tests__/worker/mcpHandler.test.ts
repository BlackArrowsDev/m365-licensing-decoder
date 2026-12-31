// @vitest-environment node
import { describe, it, expect } from "vitest";
import { parseCatalog } from "@/lib/catalog";
import { loadCatalogSources } from "@/lib/plans";
import { MAX_IDENTIFIER_LENGTH, MAX_SEARCH_QUERY_LENGTH } from "@/lib/catalogQueries";
import { MAX_MCP_REQUEST_BYTES } from "@/worker/boundedRequest";
import { handleMcpRequest } from "@/worker/mcpHandler";

const catalog = parseCatalog(loadCatalogSources());

interface ToolDescription {
  name: string;
  inputSchema: { properties: Record<string, { maxLength?: number }> };
}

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

  it("should publish a maximum length for every string argument", async () => {
    const { body } = await rpc("tools/list");
    const tools = Object.fromEntries(
      body.result.tools.map((tool: ToolDescription) => [tool.name, tool]),
    ) as Record<string, ToolDescription>;

    expect(tools.get_plan.inputSchema.properties.plan_id.maxLength).toBe(
      MAX_IDENTIFIER_LENGTH,
    );
    expect(tools.get_plan.inputSchema.properties.category.maxLength).toBe(
      MAX_IDENTIFIER_LENGTH,
    );
    expect(tools.compare_plans.inputSchema.properties.from_plan_id.maxLength).toBe(
      MAX_IDENTIFIER_LENGTH,
    );
    expect(tools.compare_plans.inputSchema.properties.to_plan_id.maxLength).toBe(
      MAX_IDENTIFIER_LENGTH,
    );
    expect(tools.search_features.inputSchema.properties.query.maxLength).toBe(
      MAX_SEARCH_QUERY_LENGTH,
    );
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
    expect(body.result.content[0].text).not.toContain("e9");
  });

  it("should reject an overlong argument without reflecting it", async () => {
    const planId = "x".repeat(MAX_IDENTIFIER_LENGTH + 1);
    const { body } = await rpc("tools/call", {
      name: "get_plan",
      arguments: { plan_id: planId },
    });

    expect(body.result.isError).toBe(true);
    expect(JSON.stringify(body)).not.toContain(planId);
  });

  it("should reject an oversized body even when Content-Length is inaccurate", async () => {
    const response = await handleMcpRequest(
      new Request("https://decoder.test/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          "Content-Length": "1",
        },
        body: "x".repeat(MAX_MCP_REQUEST_BYTES + 1),
      }),
      catalog,
    );

    expect(response.status).toBe(413);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(await response.text()).toBe("Request body too large.");
  });

  it("should add CORS headers so browser-based clients can connect", async () => {
    const { response } = await rpc("tools/list");
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });
});
