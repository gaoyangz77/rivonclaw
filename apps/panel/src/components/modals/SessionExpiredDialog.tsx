import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { getHost } from "../../host/index.js";
import { TkButton, TkModal, TkModalBody, TkModalFooter, TkText } from "../design-system/index.js";

/**
 * Shown when the session ended while the Panel was open, on a host that can take a new sign-in
 * without reloading (`auth.signInAgain`). The pages underneath stay mounted with whatever was typed
 * into them; signing in happens in another tab and this one carries on.
 */
export const SessionExpiredDialog = observer(function SessionExpiredDialog() {
  const { t } = useTranslation();
  const signInAgain = getHost().auth.signInAgain;
  const needed = signInAgain?.needed() ?? false;
  const [checking, setChecking] = useState(false);
  const [stillSignedOut, setStillSignedOut] = useState(false);

  useEffect(() => {
    if (!needed || !signInAgain) return;
    setStillSignedOut(false);
    // Coming back to this tab after signing in elsewhere picks the session up without a click.
    const onReturn = () => {
      if (document.visibilityState !== "visible") return;
      signInAgain
        .resume()
        .catch((error) => console.error("[panel] could not check for a new session", error));
    };
    window.addEventListener("focus", onReturn);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      window.removeEventListener("focus", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [needed, signInAgain]);

  if (!signInAgain) return null;

  async function checkNow() {
    if (!signInAgain) return;
    setChecking(true);
    try {
      setStillSignedOut(!(await signInAgain.resume()));
    } catch (error) {
      console.error("[panel] could not check for a new session", error);
      setStillSignedOut(true);
    } finally {
      setChecking(false);
    }
  }

  return (
    <TkModal
      isOpen={needed}
      onClose={() => {}}
      title={t("workspace.sessionExpiredTitle")}
      size="sm"
      hideCloseButton
      preventBackdropClose
      padding="none"
    >
      <TkModalBody>
        <p className="tk-v1-confirm-message">{t("workspace.sessionExpiredBody")}</p>
        {stillSignedOut && (
          <TkText as="p" tone="muted" size="supporting" role="status">
            {t("workspace.sessionExpiredStillOut")}
          </TkText>
        )}
      </TkModalBody>
      <TkModalFooter
        actions={
          <TkButton variant="secondary" disabled={checking} onClick={() => void checkNow()}>
            {t("workspace.sessionExpiredResume")}
          </TkButton>
        }
        primary={
          <TkButton variant="primary" onClick={() => signInAgain.open()}>
            {t("workspace.sessionExpiredSignIn")}
          </TkButton>
        }
      />
    </TkModal>
  );
});
