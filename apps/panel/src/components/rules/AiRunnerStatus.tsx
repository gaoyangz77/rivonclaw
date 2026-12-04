import { useTranslation } from "react-i18next";
import { hostSupports } from "../../host/index.js";
import { TkAlert, TkButton, TkPrivate } from "../design-system/index.js";
import type { AiRunnerState } from "./useAiRunner.js";

/** Failed shops named in the list; the rest are counted. */
const NAMED_FAILURES = 10;

interface AiRunnerStatusProps {
  runner: AiRunnerState;
  /** Another operation of the group is running. */
  busy: boolean;
}

/**
 * The standing note of an AI switch group (ADR-141): shops whose AI is on while nothing runs it,
 * with one button that starts a runner for them; progress while it works; and the shops that could
 * not be started, each with its reason. Words are the seller's: on Desktop a computer runs the
 * AI, on the web the cloud does.
 */
export function AiRunnerStatus({ runner, busy }: AiRunnerStatusProps) {
  const { t } = useTranslation();
  const host = hostSupports("csBridge") ? "desktop" : "web";
  const named = runner.failures.slice(0, NAMED_FAILURES);

  return (
    <>
      {runner.progress && (
        <TkAlert tone="info" role="status">
          {t("shopSettings.runner.progress", runner.progress)}
        </TkAlert>
      )}
      {!runner.progress && runner.missing > 0 && (
        <TkAlert
          tone="warning"
          actions={
            <TkButton size="sm" disabled={busy || runner.running} onClick={() => void runner.runForMissing()}>
              {t(`shopSettings.runner.${host}.action`)}
            </TkButton>
          }
        >
          {t(`shopSettings.runner.${host}.missing`, { count: runner.missing })}
        </TkAlert>
      )}
      {runner.failures.length > 0 && (
        <TkAlert tone="danger" title={t("shopSettings.runner.failedTitle", { count: runner.failures.length })}>
          <ul>
            {named.map((failure) => (
              <li key={failure.shopId}>
                <TkPrivate sensitive={failure.labelSensitive}>{failure.label}</TkPrivate>
                {": "}
                {t(failure.reasonKey)}
              </li>
            ))}
          </ul>
          {runner.failures.length > named.length && (
            <p>{t("shopSettings.runner.failedMore", { count: runner.failures.length - named.length })}</p>
          )}
        </TkAlert>
      )}
    </>
  );
}
