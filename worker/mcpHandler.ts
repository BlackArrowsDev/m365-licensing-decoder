import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import type { Catalog } from "../lib/catalog";
import { CORS_HEADERS } from "./api";
import { readBoundedRequest } from "./boundedRequest";
import { createMcpServer } from "./mcpServer";

/**
 * Stateless Streamable HTTP MCP endpoint: a fresh server and transport per
 * request, JSON responses instead of SSE. Nothing is stored between calls, so
 * the Worker needs no Durable Objects or KV.
 */
export async function handleMcpRequest(request: Request, catalog: Catalog): Promise<Response> {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });

  const boundedRequest = await readBoundedRequest(request);
  if (boundedRequest instanceof Response) return boundedRequest;

  const server = createMcpServer(catalog);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  const response = await transport.handleRequest(boundedRequest);

  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(CORS_HEADERS)) headers.set(name, value);
  return new Response(response.body, { status: response.status, headers });
}
