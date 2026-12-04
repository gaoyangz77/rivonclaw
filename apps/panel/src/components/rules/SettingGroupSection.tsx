import { useState } from "react";
import { GQL } from "@rivonclaw/core";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkAlert, TkFormStack } from "../design-system/index.js";
import { PlanRefusalAlert } from "../billing/PlanNotices.js";
import type { SettingGroupDescriptor } from "./rules-types.js";
import { useSettingGroup } from "./useSettingGroup.js";
import { AccountSettingPanel } from "./AccountSettingPanel.js";
import { AdoptShopDialog } from "./AdoptShopDialog.js";
import { AiRunnerStatus } from "./AiRunnerStatus.js";
import { ExceptionShopsPanel } from "./ExceptionShopsPanel.js";
import { ShopSourceDialog } from "./ShopSourceDialog.js";

interface SettingGroupSectionProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
}

/**
 * One setting group, the same for every group (ADR-139): the account setting, and the shops that
 * differ with a way to change each. What differs per group is the descriptor. The page has loaded
 * the shops and defaults before it renders this.
 */
function SettingGroupSectionImpl<TValue>({ descriptor }: SettingGroupSectionProps<TValue>) {
  const { t } = useTranslation();
  const state = useSettingGroup(descriptor);
  const [adopting, setAdopting] = useState(false);
  // The id of the shop being changed; the dialog reads its row again on every render.
  const [changingShopId, setChangingShopId] = useState<string | null>(null);
  // Set when a following shop is made an exception: the dialog opens on "use its own".
  const [startAsOwn, setStartAsOwn] = useState(false);

  const { account, rows } = state;
  const changingRow = changingShopId ? rows.find((row) => row.id === changingShopId) : undefined;
  const dialogOpen = adopting || changingRow !== undefined;

  return (
    <TkFormStack>
      {!dialogOpen && <PlanRefusalAlert error={state.planRefusal} />}
      {!dialogOpen && state.errorKey && <TkAlert tone="danger">{t(state.errorKey)}</TkAlert>}
      {!dialogOpen && state.notice && (
        <TkAlert tone="success">{t(state.notice.key, { count: state.notice.count })}</TkAlert>
      )}
      {descriptor.aiService && <AiRunnerStatus runner={state.runner} busy={state.busy} />}
      <AccountSettingPanel
        descriptor={descriptor}
        account={account}
        rows={rows}
        tally={state.tally}
        busy={state.busy}
        onSave={state.saveAccountSetting}
        onAdopt={() => {
          state.clearMessages();
          setAdopting(true);
        }}
      />
      {account && (
        <ExceptionShopsPanel
          descriptor={descriptor}
          rows={rows}
          accountRevision={account.revision}
          followingCount={state.tally.following}
          busy={state.busy}
          onChange={(shopId) => {
            state.clearMessages();
            setStartAsOwn(false);
            setChangingShopId(shopId);
          }}
          onAddException={(shopId) => {
            state.clearMessages();
            setStartAsOwn(true);
            setChangingShopId(shopId);
          }}
          onAlign={state.alignShops}
          onFollow={state.followShops}
          onClear={state.clearAccountSetting}
        />
      )}
      {adopting && (
        <AdoptShopDialog
          descriptor={descriptor}
          rows={rows}
          busy={state.busy}
          errorKey={state.errorKey}
          planRefusal={state.planRefusal}
          onAdopt={async (shopId) => {
            const adopted = await state.adoptShop(shopId);
            if (adopted) setAdopting(false);
            return adopted;
          }}
          onClose={() => setAdopting(false)}
        />
      )}
      {account && changingRow && (
        <ShopSourceDialog
          key={changingRow.id}
          descriptor={descriptor}
          row={changingRow}
          initialMode={startAsOwn ? GQL.ShopSettingSourceMode.Own : undefined}
          accountValue={account.value}
          busy={state.busy}
          errorKey={state.errorKey}
          planRefusal={state.planRefusal}
          onSave={async (mode, addition, own) => {
            const saved = own
              ? await state.saveShopOwn(changingRow.id, own.value, mode !== changingRow.mode, own.changed)
              : await state.setShopSource(changingRow.id, mode, addition);
            if (saved) setChangingShopId(null);
            return saved;
          }}
          onClose={() => setChangingShopId(null)}
        />
      )}
    </TkFormStack>
  );
}

// `observer` erases the component's type parameter; restore it.
export const SettingGroupSection = observer(SettingGroupSectionImpl) as typeof SettingGroupSectionImpl;
