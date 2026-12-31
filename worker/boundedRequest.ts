import { CORS_HEADERS } from "./api";

/** MCP requests are small JSON-RPC messages; anything larger is rejected before parsing. */
export const MAX_MCP_REQUEST_BYTES = 64 * 1024;

function requestTooLarge(): Response {
  return new Response("Request body too large.", {
    status: 413,
    headers: { "Content-Type": "text/plain; charset=utf-8", ...CORS_HEADERS },
  });
}

function hasOversizedContentLength(request: Request): boolean {
  const declared = Number(request.headers.get("Content-Length"));
  return Number.isFinite(declared) && declared > MAX_MCP_REQUEST_BYTES;
}

/** Streams the body, stopping as soon as it passes the limit. Returns null when it does. */
async function readAtMost(
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
): Promise<Uint8Array<ArrayBuffer> | null> {
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (let next = await reader.read(); !next.done; next = await reader.read()) {
    total += next.value.byteLength;
    if (total > maxBytes) {
      // The 413 is the answer either way; a failed cancel changes nothing for the caller.
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(next.value);
  }
  return concatChunks(chunks, total);
}

function concatChunks(chunks: Uint8Array[], totalBytes: number): Uint8Array<ArrayBuffer> {
  const joined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return joined;
}

/**
 * Buffers at most MAX_MCP_REQUEST_BYTES of the body before the MCP SDK parses it,
 * even when Content-Length is missing or understated. Returns a 413 response
 * when the body is too large, otherwise an equivalent request with the buffered body.
 */
export async function readBoundedRequest(request: Request): Promise<Request | Response> {
  if (hasOversizedContentLength(request)) return requestTooLarge();
  if (!request.body) return request;

  const body = await readAtMost(request.body, MAX_MCP_REQUEST_BYTES);
  if (!body) return requestTooLarge();

  const headers = new Headers(request.headers);
  headers.delete("Content-Length");
  return new Request(request, { body, headers });
}
