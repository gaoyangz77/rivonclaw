import { useState } from "react";
import {
  TkAiBubble,
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkCornerDrawer,
  TkField,
  TkGuideImage,
  TkGuidedFocus,
  TkMetric,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPersonaBadge,
  TkPersonaCard,
  TkPersonaNote,
  TkSandboxStage,
  TkSandboxStep,
  TkSection,
  TkStack,
  TkStatGrid,
  TkText,
} from "../../components/design-system/index.js";
import jiangPortrait from "../../assets/onboarding/personas/jiang-concierge.webp";
import linPortrait from "../../assets/onboarding/personas/lin-cs-lead.webp";
import luPortrait from "../../assets/onboarding/personas/lu-creator-lead.webp";
import zhiweiPortrait from "../../assets/onboarding/personas/zhiwei-ops-analyst.webp";
import redlineGuide from "../../assets/guides/guide-cs-redline-approval.png";

const DIAGNOSIS = [
  { label: "Synced products", value: "128", note: "128 synced active products" },
  { label: "Unread buyer messages", value: "6", note: "6 unread buyer messages" },
  { label: "Pending creator samples", value: "12", note: "12 pending creator sample requests" },
  { label: "Pending returns & refunds", value: "3", note: "3 return & refund requests (1 urgent)" },
  { label: "Low-rating reviews", value: "4", note: "4 low-rating reviews in total" },
];

const PERSONAS = [
  { id: "jiang", src: jiangPortrait, name: "Jiang", title: "Setup lead", summary: "Connects shops, shared product knowledge and team roles." },
  { id: "lin", src: linPortrait, name: "Lin", title: "AI customer service lead", summary: "Answers buyers around the clock and stops at your refund limit." },
  { id: "leo", src: luPortrait, name: "Leo", title: "Creator outreach lead", summary: "Reviews sample requests and follows up after delivery." },
  { id: "vera", src: zhiweiPortrait, name: "Vera", title: "Shop analyst", summary: "Reads orders, returns and ads, then sends a morning report." },
];

/**
 * Design Lab specimens for the onboarding parts: the corner drawer (README 6.45), the guided-tour
 * highlight (6.46), the shop diagnosis strip recipe (6.23, `TkStatGrid` 2xs), the specialist
 * personas (6.86) and the practice run (6.87).
 */
export function OnboardingSpecimens() {
  const [goal, setGoal] = useState("lin");
  const [decided, setDecided] = useState(false);
  return (
    <>
      <TkSection
        title="Specialist persona"
        description="Badge (sm, md, lg), the goal-picker card with its pressed state, and the note a specialist speaks in. AI Teal rings an AI specialist; T Blue a seller."
        variant="raised"
      >
        <TkStack gap="md">
          <TkCluster gap="md">
            <TkPersonaBadge src={linPortrait} name="Lin" title="AI customer service lead" size="sm" />
            <TkPersonaBadge
              src={luPortrait}
              name="Leo"
              title="Creator outreach lead"
              status={<TkBadge tone="success">On duty</TkBadge>}
            />
            <TkPersonaBadge src={jiangPortrait} name="Jiang" title="Setup lead" size="lg" />
            <TkPersonaBadge src={zhiweiPortrait} name="You" title="Shop owner" agency="seller" />
          </TkCluster>
          <div className="tk-design-lab-card-grid" role="group" aria-label="Who should start first">
            {PERSONAS.map((persona) => (
              <TkPersonaCard
                key={persona.id}
                src={persona.src}
                name={persona.name}
                title={persona.title}
                summary={persona.summary}
                selected={goal === persona.id}
                status={goal === persona.id ? <TkBadge tone="accent">Pinned first</TkBadge> : undefined}
                onSelect={() => setGoal(persona.id)}
              />
            ))}
          </div>
          <TkPersonaNote
            src={jiangPortrait}
            name="Jiang"
            action={
              <TkButton size="sm" variant="secondary">
                Open the guide
              </TkButton>
            }
          >
            Your shop is connected. Next, let Lin handle a refund over your limit in 30 seconds.
          </TkPersonaNote>
        </TkStack>
      </TkSection>

      <TkSection
        title="Practice run"
        description="A tryout on sample data: input, AI finding, the seller's call and the outcome, each on its own rail. The aside holds the real screen."
        variant="raised"
      >
        <TkSandboxStage
          header={
            <>
              <TkPersonaBadge src={linPortrait} name="Lin" title="AI customer service lead" />
              <TkBadge tone={decided ? "success" : "neutral"}>{decided ? "Tried" : "Sample data"}</TkBadge>
            </>
          }
          aside={
            <TkGuideImage
              src={redlineGuide}
              alt="A refund over the limit waits for your approval"
              enlargeLabel="Enlarge the screenshot"
              closeLabel="Close"
            />
          }
        >
          <TkSandboxStep agency="input" label="Buyer asks">
            A full refund of $58 and keep the item.
          </TkSandboxStep>
          <TkSandboxStep agency="ai" label="Lin found" status={<TkBadge tone="warning">Awaiting approval</TkBadge>}>
            Over your $20 limit: the promise is frozen and sent to you.
          </TkSandboxStep>
          <TkSandboxStep agency="seller" label="Your call">
            <TkCluster gap="sm">
              <TkButton size="sm" variant="primary" onClick={() => setDecided(true)}>
                Approve $15
              </TkButton>
              <TkButton size="sm" variant="secondary" onClick={() => setDecided(false)}>
                Reset
              </TkButton>
            </TkCluster>
          </TkSandboxStep>
          {decided ? (
            <TkSandboxStep agency="outcome" label="Lin replied" status={<TkBadge tone="success">Closed</TkBadge>}>
              <TkAiBubble role="assistant">So sorry about the leak! We have refunded $15. Please keep it.</TkAiBubble>
            </TkSandboxStep>
          ) : null}
        </TkSandboxStage>
      </TkSection>

      <TkSection
        title="Corner drawer"
        description="A raised panel in the bottom-right corner: header band, one scrolling body, footer band. Here a stage keeps it inside the page."
        variant="raised"
      >
        <div className="tk-design-lab-corner-stage">
          <TkCornerDrawer
            className="tk-design-lab-corner-drawer"
            aria-label="Setup guide"
            title="Setup guide"
            badge={<TkBadge tone="accent">2/4</TkBadge>}
            description="Run the core setup in order. Pause or redo any step."
            closeLabel="Close the guide"
            onClose={() => {}}
            footer={
              <>
                <TkCluster justify="between">
                  <TkText tone="muted" size="supporting">
                    Need to check the shop setup?
                  </TkText>
                  <TkButton size="sm" variant="ghost">
                    Hide the guide
                  </TkButton>
                </TkCluster>
                <TkText tone="muted" size="supporting">
                  Reopen it any time from the Setup guide button.
                </TkText>
              </>
            }
          >
            <TkAlert tone="success" title="Your first campaign is live">
              <p>Next, spend two minutes on AI customer service and the refund rules.</p>
              <TkButton size="sm" variant="primary">
                Continue with step 3
              </TkButton>
            </TkAlert>
            <TkPanel variant="framed" padding="sm">
              <TkCluster justify="between">
                <strong>1. Connect a TikTok shop</strong>
                <TkBadge tone="success">Done</TkBadge>
              </TkCluster>
            </TkPanel>
            <TkPanel variant="framed" padding="sm">
              <TkCluster justify="between">
                <strong>2. Create the first campaign</strong>
                <TkBadge tone="success">Done</TkBadge>
              </TkCluster>
            </TkPanel>
            <TkPanel variant="framed" padding="sm">
              <TkCluster justify="between">
                <strong>3. Turn on AI customer service</strong>
                <TkBadge tone="accent">Next</TkBadge>
              </TkCluster>
            </TkPanel>
          </TkCornerDrawer>
        </div>
      </TkSection>

      <TkSection
        title="Guided focus"
        description="A ring, a pointer label and a coach card around the control the seller should use next. The control stays usable and nothing is dimmed."
        variant="raised"
      >
        <div className="tk-design-lab-guided-grid">
          <TkGuidedFocus active={false} label="Click here">
            <TkField label="Daily outreach target" type="number" width="xs" defaultValue="100" />
          </TkGuidedFocus>
          <TkGuidedFocus active label="Click here to fill in the recommended target">
            <TkField label="Daily outreach target" type="number" width="xs" defaultValue="100" />
          </TkGuidedFocus>
          <TkGuidedFocus
            active
            placement="bottom"
            align="end"
            label="Target filled in, press Continue"
            coach={{
              progress: "1 / 6",
              title: "Pick the daily target",
              description: "How many creators the AI contacts each day. Start low and raise it later.",
              skipLabel: "Skip tour",
              onSkip: () => {},
              nextLabel: "Next",
              onNext: () => {},
            }}
          >
            <TkField label="Contact email" width="lg" defaultValue="seller@example.test" />
          </TkGuidedFocus>
        </div>
      </TkSection>

      <TkSection
        title="Shop diagnosis strip"
        description="Five short numbers: a panel with a header on a page (xs cards, a note each), the bare 2xs grid in a dialog."
        variant="raised"
      >
        <TkPanel variant="framed" padding="none">
          <TkPanelHeader
            headingLevel={2}
            title="Your shop diagnosis"
            description="Shop connected: Brightloom Home (US)"
            actions={
              <TkButton size="sm" variant="ghost">
                Refresh
              </TkButton>
            }
          />
          <TkPanelBody padding="sm">
            <TkStatGrid minItemWidth="xs">
              {DIAGNOSIS.map((item) => (
                <TkMetric key={item.label} label={item.label} value={item.value} note={item.note} />
              ))}
            </TkStatGrid>
          </TkPanelBody>
        </TkPanel>
        <div className="tk-design-lab-snapshot-dialog">
          <TkStatGrid minItemWidth="2xs">
            {DIAGNOSIS.map((item) => (
              <TkMetric key={item.label} label={item.label} value={item.value} />
            ))}
          </TkStatGrid>
        </div>
      </TkSection>
    </>
  );
}
