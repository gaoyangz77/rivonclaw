import { afterEach, describe, expect, it, vi } from "vitest";
import type { IncomingMessage, ServerResponse } from "node:http";
import { API } from "@rivonclaw/core/api-contract";
import { RouteRegistry } from "../../infra/api/route-registry.js";
import { registerCloseoutHandlers } from "../api.js";
import { setCloseoutService } from "../closeout-ref.js";
import { CloseoutError } from "../closeout-types.js";

function call(): Promise<{ status: number; body: Record<string, unknown> }> {
  const registry = new RouteRegistry();
  registerCloseoutHandlers(registry);
  const route = API["closeout.submit"];
  expect(registry.listRoutes()).toContainEqual(
    expect.objectContaining({ method: route.method, path: route.path }),
  );
  return new Promise((resolve, reject) => {
    const res = {
      writeHead: vi.fn(),
      end: vi.fn((payload: string) => resolve({ status: res.writeHead.mock.calls[0]![0], body: JSON.parse(payload) })),
    } as unknown as ServerResponse & { writeHead: ReturnType<typeof vi.fn> };
    registry
      .dispatch({ method: route.method, headers: {} } as IncomingMessage, res, new URL(`http://x${route.path}`), route.path, {})
      .catch(reject);
  });
}

afterEach(() => setCloseoutService(null as never));

describe("POST /api/closeout/submit", () => {
  it("returns the receipt on success", async () => {
    const result = { receipt: { submittedAt: "t" }, skipped: { weixin: [], feishu: [] }, filesOverTotalCap: 0 };
    setCloseoutService({ submitUserMigration: vi.fn().mockResolvedValue(result) } as never);
    expect(await call()).toEqual({ status: 200, body: result });
  });

  it("returns a named error code, not a swallowed failure", async () => {
    setCloseoutService({
      submitUserMigration: vi.fn().mockRejectedValue(new CloseoutError("NOT_SIGNED_IN", "sign in")),
    } as never);
    expect(await call()).toEqual({ status: 409, body: { errorCode: "NOT_SIGNED_IN", error: "sign in" } });
    setCloseoutService({
      submitUserMigration: vi.fn().mockRejectedValue(new CloseoutError("CHANNELS_TOO_LARGE", "big")),
    } as never);
    expect((await call()).status).toBe(413);
  });
});
