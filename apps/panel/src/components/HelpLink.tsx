import { useTranslation } from "react-i18next";
import { API, clientPath } from "@rivonclaw/core/api-contract";
import { fetchJson } from "../api/client.js";
import { EXTERNAL_LINKS } from "../lib/external-links.js";
import { HomeIcon } from "./icons.js";
import { hostSupports } from "../host/index.js";

/**
 * Where help leads and how it opens. Desktop hands the visit to the system browser (signed in);
 * a browser has no Desktop to hand it to, so it is an ordinary link in a new tab.
 */
export function getHelpLink(): { href: string; external: boolean; onSelect?: () => void } {
  if (!hostSupports("desktopAuthFlows")) return { href: EXTERNAL_LINKS.homepage, external: true };
  return {
    href: EXTERNAL_LINKS.homepage,
    external: false,
    onSelect: () => {
      void fetchJson<{ authenticated: boolean }>(clientPath(API["auth.webOpen"]), {
        method: "POST",
      });
    },
  };
}

export function HelpLink() {
  const { t } = useTranslation();
  const help = getHelpLink();

  return (
    <a
      className="sidebar-action-trigger sidebar-action-tooltip help-link-trigger"
      href={help.href}
      data-tooltip={t("common.openWebsite")}
      aria-label={t("common.openWebsite")}
      target={help.external ? "_blank" : undefined}
      rel={help.external ? "noreferrer" : undefined}
      onClick={(event) => {
        if (!help.onSelect) return;
        event.preventDefault();
        help.onSelect();
      }}
    >
      <HomeIcon size={18} />
    </a>
  );
}
