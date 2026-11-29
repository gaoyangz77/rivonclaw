import { useTranslation } from "react-i18next";
import { TkAlert } from "../../../components/design-system/index.js";

/** The one-place rule: an account lives in one place, so it is disconnected on Desktop first. */
export function ConnectNotice() {
  const { t } = useTranslation();
  return <TkAlert tone="warning">{t("backendChannels.desktopHint")}</TkAlert>;
}
