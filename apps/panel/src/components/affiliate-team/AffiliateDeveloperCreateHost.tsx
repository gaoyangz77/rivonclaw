import { observer } from "mobx-react-lite";
import { useAffiliateDeveloperRoster } from "./hooks/useAffiliateDeveloperRoster.js";
import { AffiliateDeveloperDialogs } from "./AffiliateDeveloperDialogs.js";
import { AffiliatePageFrame } from "./AffiliateUi.js";

/**
 * The new-BD form, opened in place from another page (Members & permissions, when the owner picks
 * the BD role for a new member) without the roster around it. It is the form the Team page's
 * "Add" opens, saving the same BD record; `onCreated` gets the new BD's id once it is saved.
 */
export const AffiliateDeveloperCreateHost = observer(function AffiliateDeveloperCreateHost({
  onCreated,
  onClose,
}: {
  onCreated: (developerId: string) => void;
  onClose: () => void;
}) {
  const roster = useAffiliateDeveloperRoster({
    startWithNewDeveloper: true,
    onDeveloperCreated: onCreated,
    onEditorClose: onClose,
  });
  return (
    // The frame is hidden (`is-detail-only`); it stays the dialogs' ancestor, where they read the team page's variables.
    <AffiliatePageFrame className="affiliate-team-page is-detail-only">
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
