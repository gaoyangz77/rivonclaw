import { useTranslation } from "react-i18next";
import { API, clientPath } from "@rivonclaw/core/api-contract";
import { fetchJson } from "../api/client.js";
import { TkIconButton } from "./design-system/index.js";
import { ExternalLinkIcon } from "./icons.js";

/** Asks Desktop to open the app in the system browser. Desktop only: gate the caller with `desktopSettings`. */
export function openAppInBrowser(): void {
  void fetchJson<{ ok: boolean }>(clientPath(API["app.openInBrowser"]), { method: "POST" });
}

export function OpenInBrowserButton() {
  const { t } = useTranslation();

  return (
    <TkIconButton variant="ghost" label={t("common.openInBrowser")} onClick={openAppInBrowser}>
      <ExternalLinkIcon size={18} />
    </TkIconButton>
  );
}
