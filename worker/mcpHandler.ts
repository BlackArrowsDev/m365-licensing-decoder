import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import type { Catalog } from "../lib/catalog";
import { CORS_HEADERS } from "./api";
import { createMcpServer } from "./mcpServer";

export const MAX_MCP_REQUEST_BYTES = 64 * 1024;

function requestTooLarge(): Response {
  return new Response("Request body too large.", {
    status: 413,
    headers: { "Content-Type": "text/plain; charset=utf-8", ...CORS_HEADERS },
  });
}

/** Reads at most one small MCP request before the SDK parses or copies it. */
async function readBoundedRequest(request: Request): Promise<Request | Response> {
  const contentLength = request.headers.get("Content-Length");
  if (contentLength !== null && Number(contentLength) > MAX_MCP_REQUEST_BYTES) {
    return requestTooLarge();
  }
  if (!request.body) return request;

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytesRead = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytesRead += value.byteLength;
      if (bytesRead > MAX_MCP_REQUEST_BYTES) {
        await reader.cancel().catch(() => undefined);
        return requestTooLarge();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(bytesRead);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const headers = new Headers(request.headers);
  headers.delete("Content-Length");
  return new Request(request, { body, headers });
}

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
