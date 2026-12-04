import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { TkAlert, TkButton, TkLoadingState, TkPanel, TkPanelBody } from "../design-system/index.js";
import { useRulesLoad } from "./useSettingGroup.js";
import type { SettingGroupRegistration } from "./setting-group-registration.js";
import "./rules.css";

/**
 * The part of a rules page that works on shop settings (ADR-139, ADR-140): the registered setting
 * groups listed on the left, the selected one on the right, with the shops and defaults they need
 * loaded first. A rules page of any agent differs only in the groups it registers and in what else
 * it shows around this.
 */
export function SettingGroupBrowser({ groups }: { groups: readonly SettingGroupRegistration[] }) {
  const { t } = useTranslation();
  const { loadState, reload } = useRulesLoad();
  const [selected, setSelected] = useState(groups[0]?.group);
  const current = groups.find((entry) => entry.group === selected) ?? groups[0];

  let content: ReactNode;
  if (loadState === "loading") {
    content = <TkLoadingState label={t("shopSettings.loading")} size="inline" />;
  } else if (loadState === "error") {
    content = (
      <TkAlert
        tone="danger"
        actions={<TkButton size="sm" onClick={() => void reload()}>{t("shopSettings.retry")}</TkButton>}
      >
        {t("shopSettings.loadFailed")}
      </TkAlert>
    );
  } else {
    content = (
      <div className="rules-layout">
        <TkPanel padding="none" role="navigation" aria-label={t("shopSettings.groupList.title")} className="rules-group-list">
          <TkPanelBody>
            <ul className="rules-group-items">
              {groups.map(({ group, ListItem }) => (
                <ListItem key={group} selected={group === current?.group} onSelect={() => setSelected(group)} />
              ))}
            </ul>
          </TkPanelBody>
        </TkPanel>
        {current && <current.Section key={current.group} />}
      </div>
    );
  }

  return <>{content}</>;
}
