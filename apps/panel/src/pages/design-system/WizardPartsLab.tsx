import { useState } from "react";
import {
  TkButton,
  TkChoiceSelect,
  TkCluster,
  TkDisclosure,
  TkField,
  TkFormGroup,
  TkFormRow,
  TkFormStack,
  TkModal,
  TkModalFooter,
  TkModalHeader,
  TkModalPanes,
  TkList,
  TkPanel,
  TkSection,
  TkSegmentedField,
  TkStepIntro,
  TkStepRail,
  TkText,
  TkTextArea,
  type TkStepRailItem,
} from "../../components/design-system/index.js";

const WIZARD_STEPS = ["shop", "goal", "message", "confirm"] as const;
type WizardStep = (typeof WIZARD_STEPS)[number];

function railSteps(mode: "create" | "edit", current: WizardStep): TkStepRailItem[] {
  const index = WIZARD_STEPS.indexOf(current);
  const titles: Record<WizardStep, string> = {
    shop: "Shop and products",
    goal: "Goal and filters",
    message: "First message",
    confirm: "Confirm and start",
  };
  const summaries: Record<WizardStep, string> = {
    shop: "Lumen Home · 1 product",
    goal: "Creator list · 100 a day · 365 days",
    message: "Invitation and message",
    confirm: "Pre-start checks",
  };
  return WIZARD_STEPS.map((id, i) => {
    if (mode === "create") {
      return {
        id,
        title: titles[id],
        summary: i > index ? "Available after the step before" : i < index ? summaries[id] : "In progress",
        state: i < index ? "done" : i === index ? "todo" : "locked",
      };
    }
    return {
      id,
      title: titles[id],
      summary: id === "message" ? "The invitation needs a link" : summaries[id],
      state: id === "message" ? "attention" : "done",
    };
  });
}

const MODES = [
  { id: "account", label: "Account setting" },
  { id: "shop", label: "This shop only" },
];

const SHOPS = [
  { value: "us", label: "Lumen Home", description: "US" },
  { value: "uk", label: "Lumen UK", description: "GB" },
];

export function WizardPartsLab() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<WizardStep>("goal");
  const [mode, setMode] = useState("account");
  const [railMode, setRailMode] = useState<"create" | "edit">("create");
  const [railStep, setRailStep] = useState<WizardStep>("goal");
  const [disclosureOpen, setDisclosureOpen] = useState(false);
  const [shop, setShop] = useState("us");
  const [note, setNote] = useState("");

  return (
    <section id="wizard-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>11</span>
        <div>
          <h2>Wizard and form parts</h2>
          <p>
            Step rail, step intro, form group with actions, disclosure, segmented field, and the
            narrow context column of modal panes (README 6.19, 6.25, 6.28, 6.33).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkSection
          title="Step rail"
          description="The steps of a wizard beside its work area, each with a live summary. A new wizard locks later steps; an existing record lets every step be opened."
          variant="raised"
        >
          <TkFormStack>
            <TkSegmentedField
              label="Mode"
              items={[
                { id: "create", label: "New record" },
                { id: "edit", label: "Existing record" },
              ]}
              value={railMode}
              onChange={(value) => setRailMode(value as "create" | "edit")}
            />
            <TkPanel variant="subtle" padding="sm">
              <TkStepRail
                label={`Plan steps, ${railMode}`}
                steps={railSteps(railMode, railStep)}
                current={railStep}
                onSelect={(id) => setRailStep(id as WizardStep)}
                foot="Saving keeps the step you are on. You can go back to any step you have opened."
              />
            </TkPanel>
            <TkCluster>
              <TkButton variant="secondary" onClick={() => setOpen(true)}>
                Open a wizard dialog
              </TkButton>
            </TkCluster>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Step intro and form group"
          description="A step opens with its title and one sentence. A group keeps a divider from what is above it, except the first one."
          variant="raised"
        >
          <TkFormStack>
            <TkStepIntro title="Goal and filters">
              Set the daily target and the filters that stay fixed for this plan.
            </TkStepIntro>
            <TkFormGroup title="Creator source" description="It cannot be changed after the plan is created.">
              <TkChoiceSelect label="Source" value={shop} onChange={setShop} options={SHOPS} width="md" />
            </TkFormGroup>
            <TkFormGroup
              title="Knowledge base"
              description="Shared by every shop."
              actions={<TkButton size="sm" variant="secondary">Open knowledge base</TkButton>}
            >
              <TkText tone="secondary" as="p">
                The group's one action sits at the trailing end of its title row.
              </TkText>
            </TkFormGroup>
            <TkFormGroup title="Notes" description="TkList: a bulleted list, or a numbered one with ordered.">
              <TkList>
                <li>Turn off the platform's built-in auto-reply.</li>
                <li>Chats are assigned to the owner account.</li>
              </TkList>
              <TkList ordered size="body" tone="default">
                <li>Check the review.</li>
                <li>Turn it on.</li>
              </TkList>
            </TkFormGroup>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Disclosure"
          description="One button that opens a collapsible region; the content is indented under the label."
          variant="raised"
        >
          <TkFormStack>
            <TkDisclosure label="Which requirements can be filtered?">
              <TkText tone="secondary" as="p">
                Exact requirements filter creators out; approximate ones only guide the search.
              </TkText>
            </TkDisclosure>
            <TkDisclosure label="Show details" hint="5 rules" defaultOpen>
              <TkText tone="secondary" as="p">
                A quiet hint after the label says what is inside.
              </TkText>
            </TkDisclosure>
            <TkDisclosure
              label={disclosureOpen ? "Hide creator list" : "Show creator list"}
              count={6}
              open={disclosureOpen}
              onOpenChange={setDisclosureOpen}
            >
              <TkText tone="secondary" as="p">
                Controlled: the caller keeps the state and may change the label. The count sits in
                the same button.
              </TkText>
            </TkDisclosure>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Segmented field"
          description="A segmented control with the field contract: label, optional info tip, hint."
          variant="raised"
        >
          <TkFormStack>
            <TkSegmentedField
              label="Applies to"
              hint="Shops you add later follow this setting."
              items={MODES}
              value={mode}
              onChange={setMode}
            />
            <TkSegmentedField
              label="Reply tone"
              labelInfo="Account setting covers every shop; the other applies to this shop only."
              items={MODES}
              value={mode}
              onChange={setMode}
            />
            <TkSegmentedField
              label="Translation mode"
              hideLabel
              hint="Translate incoming messages into your working language."
              items={MODES}
              value={mode}
              onChange={setMode}
              size="sm"
            />
          </TkFormStack>
        </TkSection>
      </div>

      <TkModal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Edit invitation plan"
        size="2xl"
        padding="none"
        hideHeader
      >
        <TkModalHeader title="Edit invitation plan" description="Lumen Home" />
        <TkModalPanes
          aside={
            <TkStepRail
              label="Plan steps, dialog"
              steps={railSteps("edit", step)}
              current={step}
              onSelect={(id) => setStep(id as WizardStep)}
              foot="Saving keeps the step you are on."
            />
          }
          asideLabel="Plan steps"
          asideWidth="xs"
          fillHeight
        >
          <TkFormStack>
            <TkStepIntro title="Goal and filters">
              Set the daily target and the filters that stay fixed for this plan.
            </TkStepIntro>
            <TkFormGroup title="Pace" divider={false}>
              <TkFormRow>
                <TkField label="Daily target" width="xs" defaultValue="100" />
                <TkField label="Valid for (days)" width="xs" defaultValue="365" />
              </TkFormRow>
            </TkFormGroup>
            <TkFormGroup title="Contact" description="Shown to creators with the invitation.">
              <TkField label="Seller email" width="lg" defaultValue="seller@example.com" />
              <TkTextArea
                label="Note to creators"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </TkFormGroup>
          </TkFormStack>
        </TkModalPanes>
        <TkModalFooter
          cancel={
            <TkButton variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </TkButton>
          }
          primary={
            <TkButton variant="primary" onClick={() => setOpen(false)}>
              Save changes
            </TkButton>
          }
        />
      </TkModal>
    </section>
  );
}
