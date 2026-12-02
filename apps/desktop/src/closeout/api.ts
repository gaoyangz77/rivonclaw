import { createLogger } from "@rivonclaw/logger";
import { API } from "@rivonclaw/core/api-contract";
import type { RouteRegistry, EndpointHandler } from "../infra/api/route-registry.js";
import { sendJson } from "../infra/api/route-utils.js";
import { getCloseoutService } from "./closeout-ref.js";
import { CloseoutError, type CloseoutErrorCode } from "./closeout-types.js";

const log = createLogger("closeout-api");

const STATUS_BY_CODE: Record<CloseoutErrorCode, number> = {
  NOT_SIGNED_IN: 409, // not 401: the Panel treats a 401 as an expired session
  DEVICE_ID_UNKNOWN: 409,
  GATEWAY_NOT_READY: 503,
  CHANNELS_TOO_LARGE: 413,
  SCHEDULED_TASKS_TOO_LARGE: 413,
  COLLECT_FAILED: 500,
  UPLOAD_FAILED: 502,
  RELEASE_FAILED: 500,
};

// ── POST /api/closeout/submit ──
// Top-level handler of the Panel's "Migrate to the web version" click: any failure is
// logged in full here and returned with a stable code the Panel can translate.
const submit: EndpointHandler = async (_req, res) => {
  const service = getCloseoutService();
  if (!service) {
    sendJson(res, 503, { errorCode: "GATEWAY_NOT_READY", error: "Closeout is not available yet" });
    return;
  }
  try {
    sendJson(res, 200, await service.submitUserMigration());
  } catch (error) {
    log.error("Closeout submit failed:", error);
    if (error instanceof CloseoutError) {
      sendJson(res, STATUS_BY_CODE[error.code], { errorCode: error.code, error: error.message });
      return;
    }
    sendJson(res, 500, {
      errorCode: "COLLECT_FAILED",
      error: error instanceof Error ? error.message : String(error),
    });
  }
};

export function registerCloseoutHandlers(registry: RouteRegistry): void {
  registry.register(API["closeout.submit"], submit);
}
