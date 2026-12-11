import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkCornerDrawer,
  TkField,
  TkGuidedFocus,
  TkMetric,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSection,
  TkStatGrid,
  TkText,
} from "../../components/design-system/index.js";

const DIAGNOSIS = [
  { label: "Synced products", value: "128", note: "128 synced active products" },
  { label: "Unread buyer messages", value: "6", note: "6 unread buyer messages" },
  { label: "Pending creator samples", value: "12", note: "12 pending creator sample requests" },
  { label: "Pending returns & refunds", value: "3", note: "3 return & refund requests (1 urgent)" },
  { label: "Low-rating reviews", value: "4", note: "4 low-rating reviews in total" },
];

/**
 * Design Lab specimens for the onboarding parts: the corner drawer (README 6.45), the guided-tour
 * highlight (6.46), and the shop diagnosis strip recipe (6.23, `TkStatGrid` 2xs).
 */
export function OnboardingSpecimens() {
  return (
    <>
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
