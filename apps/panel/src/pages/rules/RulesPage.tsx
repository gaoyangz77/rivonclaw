import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
} from "../../components/design-system/index.js";
import { useRulesLoad } from "./hooks/useSettingGroup.js";
import type { SettingGroupRegistration } from "./setting-groups.js";
import "./rules.css";

interface RulesPageProps {
  title: string;
  description: string;
  groups: readonly SettingGroupRegistration[];
}

/**
 * The shell of a rules page (ADR-139, ADR-140): the registered setting groups listed on the left,
 * the selected one on the right. Customer Service and, later, Affiliate rules differ only in the
 * groups they register.
 */
export function RulesPage({ title, description, groups }: RulesPageProps) {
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

  return (
    <TkPageFrame className="rules-page">
      <TkPageHeader data-tutorial-id="rules-header" title={title} description={description} />
      {content}
    </TkPageFrame>
  );
}
