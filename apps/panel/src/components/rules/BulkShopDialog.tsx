import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { PlanRefusalAlert } from "../billing/PlanNotices.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkFormStack,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkPrivate,
  TkText,
} from "../design-system/index.js";
import { OwnValueEditor } from "./OwnValueEditor.js";
import type { SettingGroupDescriptor, SettingValidationSource, ShopSettingRow } from "./rules-types.js";
import { bulkStartValue, useSaveConfirmationTest } from "./rules-utils.js";
import type { BulkShopOwnState } from "./useBulkShopOwn.js";

/** Shops named in the dialog; the rest are counted. */
const NAMED_SHOPS = 10;
/** Failed shops named in the result; the rest are counted. */
const NAMED_FAILURES = 10;

interface BulkShopDialogProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  /** The chosen shops as they are now. */
  rows: readonly ShopSettingRow<TValue>[];
  accountValue: TValue;
  bulk: BulkShopOwnState<TValue>;
  validation: SettingValidationSource;
  /** Another operation of the group is running. */
  busy: boolean;
  /** Called when every chosen shop has the value; the section closes the dialog. */
  onSaved: () => void;
  onClose: () => void;
}

/**
 * Write the same own value into several shops at once: the group's own-value editor (the one a
 * single shop gets), what the write does to the shops, and after it the shops that did not take
 * it, each with its reason and a way to retry just those.
 */
export function BulkShopDialog<TValue>({
  descriptor,
  rows,
  accountValue,
  bulk,
  validation,
  busy,
  onSaved,
  onClose,
}: BulkShopDialogProps<TValue>) {
  const { t } = useTranslation();
  const stem = `shopSettings.groups.${descriptor.id}`;
  // Start from what the shops hold only when they all hold the same; later refreshes do not move it.
  const [value, setValue] = useState<TValue>(() => bulkStartValue(descriptor, rows, accountValue));
  const [confirming, setConfirming] = useState(false);
  const { saveConfirmation } = descriptor;
  const isConfirmationRequired = useSaveConfirmationTest(saveConfirmation);
  const same = descriptor.equal ?? Object.is;
  const working = busy || bulk.running;

  // A change is a shop to move to its own value, or a shop whose own value differs.
  const needsWrite = rows.some((row) => row.mode !== GQL.ShopSettingSourceMode.Own || !same(value, row.value));
  const valueChanged = rows.some((row) => !same(value, row.value));
  const problem = valueChanged ? (descriptor.validate?.(value, t, validation.forShops(rows.map((row) => row.id))) ?? null) : null;
  const emptyValue = valueChanged && descriptor.isEmptyValue(value);
  const canSave = !working && rows.length > 0 && needsWrite && !emptyValue && problem === null;
  const named = rows.slice(0, NAMED_SHOPS);
  const failures = bulk.result?.failures ?? [];
  const planRefusal = failures.find((failure) => failure.planRefusal)?.planRefusal;

  async function submit(confirmed: TValue) {
    const everyShopSaved = await bulk.save(
      rows.map((row) => row.id),
      confirmed,
    );
    if (everyShopSaved) onSaved();
  }

  async function retry() {
    if (await bulk.retryFailed()) onSaved();
  }

  function requestSave() {
    if (rows.some((row) => isConfirmationRequired(value, row.value))) {
      setConfirming(true);
    } else {
      void submit(value);
    }
  }

  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={t("shopSettings.bulk.dialogTitle", { count: rows.length, group: t(`${stem}.title`) })}
      size="lg"
      padding="none"
    >
      <TkModalBody scroll>
        <TkFormStack>
          <TkFormStack gap="sm">
            <TkText as="p" tone="muted">
              {t("shopSettings.bulk.dialogShops", { count: rows.length })}
            </TkText>
            <TkCluster>
              {named.map((row) => (
                <TkBadge key={row.id}>
                  <TkPrivate sensitive={row.labelSensitive}>{row.label}</TkPrivate>
                </TkBadge>
              ))}
              {rows.length > named.length && (
                <TkText tone="muted">{t("shopSettings.bulk.dialogMore", { count: rows.length - named.length })}</TkText>
              )}
            </TkCluster>
          </TkFormStack>
          <PlanRefusalAlert error={planRefusal} />
          {bulk.errorKey && <TkAlert tone="danger">{t(bulk.errorKey)}</TkAlert>}
          <OwnValueEditor
            descriptor={descriptor}
            value={value}
            onChange={setValue}
            disabled={working}
            scope="shops"
            problem={problem}
          />
          <TkAlert tone="warning">{t("shopSettings.bulk.dialogWarning", { count: rows.length })}</TkAlert>
          {bulk.progress && (
            <TkAlert tone="info" role="status">
              {t("shopSettings.bulk.progress", bulk.progress)}
            </TkAlert>
          )}
          {!bulk.progress && bulk.result && failures.length > 0 && (
            <TkAlert
              tone="danger"
              title={t("shopSettings.bulk.resultTitle", { saved: bulk.result.saved, failed: failures.length })}
              actions={
                <TkButton size="sm" disabled={working} onClick={() => void retry()}>
                  {t("shopSettings.bulk.retry")}
                </TkButton>
              }
            >
              <ul>
                {failures.slice(0, NAMED_FAILURES).map((failure) => (
                  <li key={failure.shopId}>
                    <TkPrivate sensitive={failure.labelSensitive}>{failure.label}</TkPrivate>
                    {": "}
                    {t(failure.reasonKey)}
                  </li>
                ))}
              </ul>
              {failures.length > NAMED_FAILURES && (
                <p>{t("shopSettings.bulk.resultMore", { count: failures.length - NAMED_FAILURES })}</p>
              )}
            </TkAlert>
          )}
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton disabled={working} onClick={onClose}>
            {t("shopSettings.account.cancel")}
          </TkButton>
        }
        primary={
          <TkButton variant="primary" disabled={!canSave} onClick={requestSave}>
            {t("shopSettings.bulk.dialogSave", { count: rows.length })}
          </TkButton>
        }
      />
      {confirming && saveConfirmation && (
        <saveConfirmation.Dialog
          scope="shops"
          shopCount={rows.length}
          value={value}
          // The shops differ in what they hold now; a question about what changes treats them as unknown.
          saved={null}
          onCancel={() => setConfirming(false)}
          onConfirm={(confirmed) => {
            setConfirming(false);
            setValue(confirmed);
            void submit(confirmed);
          }}
        />
      )}
    </TkModal>
  );
}
