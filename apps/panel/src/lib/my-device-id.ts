import { fetchJson } from "../api/client.js";

/** Desktop did not report a device id (not ready yet, or this host has none). */
export class DeviceIdUnavailableError extends Error {
  constructor() {
    super("Current device ID is unavailable. Please try again after the app is ready.");
    this.name = "DeviceIdUnavailableError";
  }
}

/**
 * This computer's device id, asked of Desktop's `/status`. Only meaningful where Desktop runs; the
 * caller checks the host first. Shared by the `useMyDeviceId` hook and the store action that gives a
 * shop's AI a runner, so both read the id the same way.
 */
export async function fetchMyDeviceId(): Promise<string> {
  const status = await fetchJson<{ deviceId?: string }>("/status");
  const deviceId = status.deviceId?.trim();
  if (!deviceId) throw new DeviceIdUnavailableError();
  return deviceId;
}
