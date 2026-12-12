import { useState } from "react";
import {
  TkButton,
  TkCluster,
  TkInset,
  TkLaneLegend,
  TkLaneRow,
  TkLaneTimeline,
  TkModal,
  TkModalBody,
  TkModalHeader,
  TkRowList,
  TkRowListHeader,
  TkRowListRow,
  TkSideDrawer,
  TkText,
  TkTimelineGap,
  tkTextClass,
} from "../../components/design-system/index.js";

function RowListSpecimen() {
  return (
    <TkRowList aria-label="Creators">
      <TkRowListHeader aria-hidden="true">
        <TkCluster justify="between">
          <span>Creator · Progress</span>
          <span>Owner</span>
        </TkCluster>
      </TkRowListHeader>
      {["Maya · Morning Routine", "Noor · Slow Living"].map((name) => (
        <TkRowListRow key={name} interactive tabIndex={0}>
          <TkInset tone="surface" padding="md">
            <TkCluster justify="between">
              <TkText strong>{name}</TkText>
              <TkText size="supporting">Avery</TkText>
            </TkCluster>
          </TkInset>
        </TkRowListRow>
      ))}
    </TkRowList>
  );
}

function DrawerSpecimen() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TkButton variant="secondary" onClick={() => setOpen(true)}>
        Open a dialog with a side drawer
      </TkButton>
      {open ? (
        <TkModal
          isOpen
          onClose={() => setOpen(false)}
          title="Collaboration"
          hideHeader
          padding="none"
          size="xl"
        >
          <TkModalHeader title="Collaboration" />
          <TkModalBody>
            <TkText tone="muted">The dialog's own content sits under the drawer.</TkText>
          </TkModalBody>
          <TkSideDrawer
            aria-label="Edit configuration"
            title="Edit configuration"
            closeLabel="Close drawer"
            onClose={() => setOpen(false)}
          >
            <TkInset padding="sm">
              <span className={tkTextClass({ tone: "muted", size: "supporting" })}>
                Form fields go here.
              </span>
            </TkInset>
          </TkSideDrawer>
        </TkModal>
      ) : null}
    </>
  );
}

export function RowListPartsLab() {
  return (
    <section id="row-list-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>31</span>
        <div>
          <h2>Row lists, lane timelines and side drawers</h2>
          <p>
            The creator list rows under one header band, the three-lane history of a relationship,
            and the editor drawer inside a dialog (README 6.74).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <RowListSpecimen />
        <TkLaneTimeline>
          <TkLaneLegend creator="Creator" system="System" operator="Staff" />
          <TkLaneRow lane="creator" meta="Creator · Nov 22, 9:00">
            Asked for a sample of the Sunrise Lamp.
          </TkLaneRow>
          <TkLaneRow lane="operator" meta="Staff · Nov 22, 9:05">
            Approved the request.
          </TkLaneRow>
          <TkTimelineGap as="div">3 days later</TkTimelineGap>
          <TkLaneRow lane="system" meta="System · Nov 25, 9:00">
            The sample was delivered.
          </TkLaneRow>
        </TkLaneTimeline>
        <DrawerSpecimen />
      </div>
    </section>
  );
}
