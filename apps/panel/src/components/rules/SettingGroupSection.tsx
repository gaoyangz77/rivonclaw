import { useState } from "react";
import { GQL } from "@rivonclaw/core";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkAlert, TkButton, TkFormStack } from "../design-system/index.js";
import { PlanRefusalAlert } from "../billing/PlanNotices.js";
import type { SettingGroupDescriptor } from "./rules-types.js";
import { sameAsAccountRows } from "./rules-utils.js";
import { useBulkShopOwn } from "./useBulkShopOwn.js";
import { useSettingGroup, useSettingValidationSource } from "./useSettingGroup.js";
import { AccountSettingPanel } from "./AccountSettingPanel.js";
import { BulkShopDialog } from "./BulkShopDialog.js";
import { AiRunnerStatus } from "./AiRunnerStatus.js";
import { ExceptionShopsPanel } from "./ExceptionShopsPanel.js";
import { ShopSourceDialog } from "./ShopSourceDialog.js";

interface SettingGroupSectionProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
}

/**
 * One setting group, the same for every group (ADR-139): the account setting, and the shops that
 * differ with a way to change each. The account setting always exists: a group the account never
 * saved shows the product default. What differs per group is the descriptor. The page has loaded
 * the shops and defaults before it renders this.
 */
function SettingGroupSectionImpl<TValue>({ descriptor }: SettingGroupSectionProps<TValue>) {
  const { t } = useTranslation();
  const state = useSettingGroup(descriptor);
  const bulk = useBulkShopOwn(descriptor, state.runner.runForShops);
  const validation = useSettingValidationSource(descriptor);
  // The id of the shop being changed; the dialog reads its row again on every render.
  const [changingShopId, setChangingShopId] = useState<string | null>(null);
  // Set when a following shop is made an exception: the dialog opens on "use its own".
  const [startAsOwn, setStartAsOwn] = useState(false);
  // The ids of the shops being given the same own value; the dialog reads their rows on every render.
  const [bulkShopIds, setBulkShopIds] = useState<readonly string[] | null>(null);

  const { account, rows } = state;
  if (!account) {
    // The backend answers every group; a missing one means the load did not complete.
    return (
      <TkAlert
        tone="danger"
        actions={
          <TkButton size="sm" onClick={() => void state.reload()}>
            {t("shopSettings.retry")}
          </TkButton>
        }
      >
        {t("shopSettings.loadFailed")}
      </TkAlert>
    );
  }
  const changingRow = changingShopId ? rows.find((row) => row.id === changingShopId) : undefined;
  const bulkRows = bulkShopIds ? rows.filter((row) => bulkShopIds.includes(row.id)) : [];
  const dialogOpen = changingRow !== undefined || bulkRows.length > 0;
  // One operation of the group at a time, whichever kind it is.
  const busy = state.busy || bulk.running;
  // The account setting was just saved and some own settings now equal it; the rows say how many still do.
  const sameCount = sameAsAccountRows(rows, account.value, descriptor.equal).length;

  function openBulk(shopIds: readonly string[]) {
    state.clearMessages();
    bulk.reset();
    setBulkShopIds(shopIds);
  }

  return (
    <TkFormStack>
      {!dialogOpen && <PlanRefusalAlert error={state.planRefusal} />}
      {!dialogOpen && state.errorKey && <TkAlert tone="danger">{t(state.errorKey)}</TkAlert>}
      {!dialogOpen && state.notice && (
        <TkAlert tone="success">{t(state.notice.key, { count: state.notice.count })}</TkAlert>
      )}
      {!dialogOpen && state.sameReminder && sameCount > 0 && (
        <TkAlert
          tone="info"
          actions={
            <>
              <TkButton size="sm" disabled={busy} onClick={() => void state.alignShops()}>
                {t("shopSettings.sameNotice.followAll")}
              </TkButton>
              <TkButton size="sm" variant="ghost" disabled={busy} onClick={state.dismissSameReminder}>
                {t("shopSettings.sameNotice.keep")}
              </TkButton>
            </>
          }
        >
          {t("shopSettings.sameNotice.message", { count: sameCount })}
        </TkAlert>
      )}
      {!dialogOpen && bulk.errorKey && <TkAlert tone="danger">{t(bulk.errorKey)}</TkAlert>}
      {!dialogOpen && bulk.result && bulk.result.failures.length === 0 && (
        <TkAlert tone="success">{t("shopSettings.bulk.savedNotice", { count: bulk.result.saved })}</TkAlert>
      )}
      {descriptor.aiService && <AiRunnerStatus runner={state.runner} busy={busy} />}
      <AccountSettingPanel
        descriptor={descriptor}
        account={account}
        rows={rows}
        tally={state.tally}
        busy={busy}
        validation={validation}
        onSave={state.saveAccountSetting}
      />
      <ExceptionShopsPanel
        descriptor={descriptor}
        rows={rows}
        accountRevision={account.revision}
        accountValue={account.value}
        followingCount={state.tally.following}
        busy={busy}
        onChange={(shopId) => {
          state.clearMessages();
          bulk.reset();
          setStartAsOwn(false);
          setChangingShopId(shopId);
        }}
        onAddException={(shopIds) => {
          if (shopIds.length === 1) {
            state.clearMessages();
            bulk.reset();
            setStartAsOwn(true);
            setChangingShopId(shopIds[0]!);
          } else {
            openBulk(shopIds);
          }
        }}
        onBulkEdit={openBulk}
        onAlign={state.alignShops}
        onFollow={state.followShops}
      />
      {changingRow && (
        <ShopSourceDialog
          key={changingRow.id}
          descriptor={descriptor}
          row={changingRow}
          initialMode={startAsOwn ? GQL.ShopSettingSourceMode.Own : undefined}
          accountValue={account.value}
          validation={validation}
          busy={busy}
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
      {bulkRows.length > 0 && (
        <BulkShopDialog
          descriptor={descriptor}
          rows={bulkRows}
          accountValue={account.value}
          bulk={bulk}
          validation={validation}
          busy={state.busy}
          onSaved={() => setBulkShopIds(null)}
          onClose={() => {
            bulk.reset();
            setBulkShopIds(null);
          }}
        />
      )}
    </TkFormStack>
  );
}

// `observer` erases the component's type parameter; restore it.
export const SettingGroupSection = observer(SettingGroupSectionImpl) as typeof SettingGroupSectionImpl;
