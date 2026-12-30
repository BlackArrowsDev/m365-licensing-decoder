// @vitest-environment node
import { describe, it, expect } from "vitest";
import { MAX_MCP_REQUEST_BYTES, readBoundedRequest } from "@/worker/boundedRequest";

function post(body: BodyInit | null, headers: Record<string, string> = {}) {
  return new Request("https://decoder.test/mcp", { method: "POST", body, headers });
}

describe("readBoundedRequest", () => {
  it("should pass through a request with no body", async () => {
    const request = new Request("https://decoder.test/mcp");
    expect(await readBoundedRequest(request)).toBe(request);
  });

  it("should return a readable copy of a small body", async () => {
    const result = await readBoundedRequest(post('{"jsonrpc":"2.0"}'));
    expect(result).toBeInstanceOf(Request);
    expect(await (result as Request).text()).toBe('{"jsonrpc":"2.0"}');
  });

  it("should accept a body exactly at the limit", async () => {
    const result = await readBoundedRequest(post("x".repeat(MAX_MCP_REQUEST_BYTES)));
    expect(result).toBeInstanceOf(Request);
  });

  it("should reject a declared Content-Length over the limit without reading", async () => {
    const result = await readBoundedRequest(
      post("{}", { "Content-Length": String(MAX_MCP_REQUEST_BYTES + 1) }),
    );
    expect((result as Response).status).toBe(413);
  });

  it("should count multi-byte characters as bytes, not characters", async () => {
    const result = await readBoundedRequest(post("é".repeat(MAX_MCP_REQUEST_BYTES / 2 + 1)));
    expect((result as Response).status).toBe(413);
  });
});
