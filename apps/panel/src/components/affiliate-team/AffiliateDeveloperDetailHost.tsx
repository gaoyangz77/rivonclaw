import { observer } from "mobx-react-lite";
import type { GQL } from "@rivonclaw/core";
import {
  useAffiliateDeveloperRoster,
  type DeveloperDetailTab,
} from "./hooks/useAffiliateDeveloperRoster.js";
import { AffiliateDeveloperDetailModal } from "./AffiliateDeveloperDetailModal.js";
import { AffiliateDeveloperDialogs } from "./AffiliateDeveloperDialogs.js";
import { AffiliatePageFrame } from "./AffiliateUi.js";

/**
 * One business developer's detail, opened in place from another page (the Creator list, on a BD's
 * name) without the roster around it. It is the same detail the Team page opens from its table,
 * with the same dialogs for moving accounts and connecting channels.
 */
export const AffiliateDeveloperDetailHost = observer(function AffiliateDeveloperDetailHost({
  developer,
  onClose,
  initialTab,
}: {
  developer: GQL.AffiliateBusinessDeveloper;
  onClose: () => void;
  /** The tab the detail opens on; CHANNELS when omitted. */
  initialTab?: DeveloperDetailTab;
}) {
  const roster = useAffiliateDeveloperRoster({
    detailOnlyDeveloper: developer,
    onDetailClose: onClose,
    initialDetailTab: initialTab,
  });
  return (
    // The frame is hidden (`is-detail-only`); it stays the dialogs' ancestor, where they read the team page's variables.
    <AffiliatePageFrame className="affiliate-team-page is-detail-only">
      <AffiliateDeveloperDetailModal detail={roster.detail} />
      <AffiliateDeveloperDialogs
        transfer={roster.transfer}
        connect={roster.connect}
        proxyPool={roster.proxyPool}
        unassigned={roster.unassigned}
        editor={roster.editor}
        confirmation={roster.confirmation}
      />
    </AffiliatePageFrame>
  );
});
