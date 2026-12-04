import { useTranslation } from "react-i18next";
import { API, clientPath } from "@rivonclaw/core/api-contract";
import { fetchJson } from "../api/client.js";
import { ExternalLinkIcon } from "./icons.js";

/** Asks Desktop to open the app in the system browser. Desktop only: gate the caller with `desktopSettings`. */
export function openAppInBrowser(): void {
  void fetchJson<{ ok: boolean }>(clientPath(API["app.openInBrowser"]), { method: "POST" });
}

export function OpenInBrowserButton() {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      className="sidebar-action-trigger sidebar-action-tooltip"
      data-tooltip={t("common.openInBrowser")}
      aria-label={t("common.openInBrowser")}
      onClick={openAppInBrowser}
    >
      <ExternalLinkIcon size={18} />
    </button>
  );
}
