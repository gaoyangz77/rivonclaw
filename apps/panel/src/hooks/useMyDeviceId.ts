import { useState, useEffect } from "react";
import { fetchJson } from "../api/client.js";
import { hostSupports } from "../host/index.js";

/**
 * This desktop's device id, fetched from Desktop `/status` on mount.
 * Shared by every affiliate/CS surface that binds work to the current device
 * (shop-level service bindings, BD outreach devices, first-run onboarding).
 */
export function useMyDeviceId(): string | null {
  const [myDeviceId, setMyDeviceId] = useState<string | null>(null);

  useEffect(() => {
    // A device id exists only where Desktop runs.
    try {
      if (!hostSupports("csBridge")) return;
    } catch {
      return;
    }
    fetchJson<{ deviceId?: string }>("/status")
      .then((status) => setMyDeviceId(status.deviceId || null))
      .catch(() => setMyDeviceId(null));
  }, []);

  return myDeviceId;
}
