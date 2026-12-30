import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { Catalog } from "../lib/catalog";
import { comparePlans } from "../lib/catalogComparison";
import {
  MAX_IDENTIFIER_LENGTH,
  MAX_SEARCH_QUERY_LENGTH,
  catalogInfo,
  getPlan,
  listPlans,
  searchFeatures,
} from "../lib/catalogQueries";

export const MCP_SERVER_NAME = "microsoft-licensing-decoder";
export const MCP_SERVER_VERSION = "0.1.0";

const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;
// Published as maxLength so clients see the limits; lib/catalogQueries enforces them too.
const PLAN_ID = z.string().max(MAX_IDENTIFIER_LENGTH, "Plan id is too long.");
const CATEGORY_ID = z.string().max(MAX_IDENTIFIER_LENGTH, "Category id is too long.");
const SEARCH_QUERY = z.string().max(MAX_SEARCH_QUERY_LENGTH, "Search query is too long.");

const INSTRUCTIONS = [
  "Answers Microsoft 365 licensing questions from a curated, versioned catalog",
  "(Business Basic/Standard/Premium, Office 365 / Microsoft 365 E1/E3/E5, F1/F3).",
  "Call catalog_info first to learn plan ids, categories and the data date.",
  "Prices are USD commercial list prices per user per month.",
  "Always tell the user the catalog's lastUpdated date and that licensing terms",
  "change; they should confirm with Microsoft or their licensing partner before buying.",
].join(" ");

type ToolResult = { content: { type: "text"; text: string }[]; isError?: boolean };

/** Runs a query and wraps its result (or its error message) as MCP tool output. */
function respond(run: () => unknown): ToolResult {
  try {
    return { content: [{ type: "text", text: JSON.stringify(run(), null, 2) }] };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text", text: message }], isError: true };
  }
}

/** One MCP server per request: the Worker serves MCP statelessly. */
export function createMcpServer(catalog: Catalog): McpServer {
  const server = new McpServer(
    { name: MCP_SERVER_NAME, version: MCP_SERVER_VERSION },
    { instructions: INSTRUCTIONS },
  );

  server.registerTool(
    "catalog_info",
    {
      title: "Catalog info",
      description:
        "Data revision date, pricing sources, plan ids, feature categories and tiers. Call this first.",
      annotations: READ_ONLY,
    },
    () => respond(() => catalogInfo(catalog)),
  );

  server.registerTool(
    "list_plans",
    {
      title: "List plans",
      description: "Every Microsoft 365 plan in the catalog with seat cap and per-user monthly prices.",
      annotations: READ_ONLY,
    },
    () => respond(() => listPlans(catalog)),
  );

  server.registerTool(
    "get_plan",
    {
      title: "Get plan",
      description: "All features of one plan (tier and limits), optionally filtered to one category.",
      inputSchema: {
        plan_id: PLAN_ID.describe("Plan id, e.g. business-premium or e3"),
        category: CATEGORY_ID.optional().describe("Category id from catalog_info, e.g. email"),
      },
      annotations: READ_ONLY,
    },
    ({ plan_id, category }) => respond(() => getPlan(catalog, plan_id, category)),
  );

  server.registerTool(
    "compare_plans",
    {
      title: "Compare plans",
      description:
        "What users gain and lose moving from one plan to another: feature changes with impact notes, price delta and transition guidance.",
      inputSchema: {
        from_plan_id: PLAN_ID.describe("Current plan id"),
        to_plan_id: PLAN_ID.describe("Target plan id"),
        include_unchanged: z.boolean().optional().describe("Also list features that stay the same"),
      },
      annotations: READ_ONLY,
    },
    ({ from_plan_id, to_plan_id, include_unchanged }) =>
      respond(() =>
        comparePlans(catalog, from_plan_id, to_plan_id, { includeUnchanged: include_unchanged }),
      ),
  );

  server.registerTool(
    "search_features",
    {
      title: "Search features",
      description:
        "Find a capability by name or id (e.g. 'autopilot', 'conditional access') and see which plans include it.",
      inputSchema: { query: SEARCH_QUERY.describe("Words to match in the feature name or id") },
      annotations: READ_ONLY,
    },
    ({ query }) => respond(() => searchFeatures(catalog, query)),
  );

  return server;
}
