import type { CloseoutService } from "./closeout-service.js";

let _service: CloseoutService | null = null;

export function setCloseoutService(service: CloseoutService): void {
  _service = service;
}

export function getCloseoutService(): CloseoutService | null {
  return _service;
}
