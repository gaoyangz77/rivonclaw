import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  TkMasterDetail,
  TkPanel,
  TkPanelBody,
  TkSelectableList,
  TkSelectableListLabel,
} from "../design-system/index.js";
import { useOptionalWorkspaceViewParam } from "../../lib/workspace-tab-context.js";
import { RulesLoadGate } from "./RulesLoadGate.js";
import type { SettingGroupRegistration } from "./setting-group-registration.js";

/**
 * The part of a rules page that works on shop settings (ADR-139, ADR-140): the registered setting
 * groups listed on the left, the selected one on the right, with the shops and defaults they need
 * loaded first. Settings that hold for the whole account without shop exceptions, and settings
 * that exist only per shop, are listed below the groups, each under its own label. A rules page of any agent differs only in the entries it registers and in what else
 * it shows around this.
 */
export function SettingGroupBrowser({ groups }: { groups: readonly SettingGroupRegistration[] }) {
  const { t } = useTranslation();
  const groupIds = useMemo(() => groups.map((entry) => entry.group), [groups]);
  const fallbackGroup = groupIds[0] ?? "";
  const [selected, setSelected] = useOptionalWorkspaceViewParam("group", groupIds, fallbackGroup);
  const current = groups.find((entry) => entry.group === selected) ?? groups[0];
  const accountGroups = groups.filter((entry) => !entry.perShop && !entry.accountOnly);
  const accountOnlyEntries = groups.filter((entry) => entry.accountOnly);
  const perShopEntries = groups.filter((entry) => entry.perShop);

  function list(entries: readonly SettingGroupRegistration[]) {
    return (
      <TkSelectableList>
        {entries.map(({ group, ListItem }) => (
          <ListItem key={group} selected={group === current?.group} onSelect={() => setSelected(group)} />
        ))}
      </TkSelectableList>
    );
  }

  /** A list of entries under its own label, or nothing when there are none. */
  function labelled(labelKey: string, entries: readonly SettingGroupRegistration[]) {
    if (entries.length === 0) return null;
    return (
      <>
        <TkSelectableListLabel>{t(labelKey)}</TkSelectableListLabel>
        {list(entries)}
      </>
    );
  }

  return (
    <RulesLoadGate>
      <TkMasterDetail
        master={
          <TkPanel padding="none" role="navigation" aria-label={t("shopSettings.groupList.title")}>
            <TkPanelBody>
              {list(accountGroups)}
              {labelled("shopSettings.accountOnly.listLabel", accountOnlyEntries)}
              {labelled("shopSettings.perShop.listLabel", perShopEntries)}
            </TkPanelBody>
          </TkPanel>
        }
      >
        {current && <current.Section key={current.group} />}
      </TkMasterDetail>
    </RulesLoadGate>
  );
}
