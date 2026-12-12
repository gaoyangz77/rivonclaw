import { useState } from "react";
import { Activity, Command, MessageSquare, Users } from "lucide-react";
import {
  TK_CHART_COLOR,
  TK_CHART_SERIES,
  TK_CHART_STATUS,
  TkAnimatedQueue,
  TkAnimatedQueueItem,
  TkBadge,
  TkButton,
  TkChartShareBar,
  TkChartSwatch,
  TkChipSelect,
  TkChoiceSelect,
  TkCheckbox,
  TkCluster,
  TkCollapsible,
  TkCommandPalette,
  TkCommandTrigger,
  type TkCommandItem,
  TkField,
  TkFormRow,
  TkFormStack,
  TkKbd,
  TkKeyValueList,
  TkMetric,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkModalPanes,
  TkModalSteps,
  TkNumberTicker,
  TkPanel,
  TkProgress,
  TkSection,
  TkSegmented,
  TkGoogleMark,
  TkSignalTrace,
  type TkSignalTraceState,
  TkSkeleton,
  TkStaggerGroup,
  TkStaggerItem,
  TkStatGrid,
  TkStepTransition,
  TkSteps,
  TkStreamingText,
  TkTableFrame,
  TkTabs,
  TkText,
  TkTextArea,
  TkTriageStack,
  type TkTriageExitDirection,
  tkChartSeriesColor,
} from "../../components/design-system/index.js";

const STEPS = [
  { id: "shop", label: "Connect shop" },
  { id: "rules", label: "Set rules" },
  { id: "replies", label: "Write replies" },
  { id: "live", label: "Go live" },
] as const;

const DAYS = [
  { id: "mon", label: "Monday" },
  { id: "tue", label: "Tuesday" },
  { id: "wed", label: "Wednesday" },
  { id: "thu", label: "Thursday" },
  { id: "fri", label: "Friday" },
] as const;

const REGIONS = [
  { value: "us", label: "United States" },
  { value: "uk", label: "United Kingdom" },
];

const ROWS = [
  ["Lumen Home", "412"],
  ["Harbor Kitchen", "287"],
  ["Meadow Textiles", "96"],
] as const;

const SERIES_NAMES = [
  "Support",
  "New",
  "Resolved",
  "Waiting",
  "Escalated",
  "Reopened",
  "Spam",
  "Other",
];

const SAMPLE_LINES: ReadonlyArray<readonly number[]> = [
  [30, 36, 34, 44, 52, 50, 58],
  [20, 22, 30, 28, 36, 40, 38],
  [12, 16, 14, 20, 18, 26, 30],
];

const LAB_TRIAGE_CARDS = [
  {
    id: "creator-1",
    name: "Maya Lin",
    handle: "@mayaglowdaily",
    gmv: "$18,400",
    fulfillment: "96%",
    avgViews: "42.5k",
    reason: "High skincare conversion with 96% sample-to-video completion in the past 30 days.",
  },
  {
    id: "creator-2",
    name: "Chloe Park",
    handle: "@chloeskincare",
    gmv: "$11,900",
    fulfillment: "91%",
    avgViews: "28.1k",
    reason: "Consistent routine tutorials matching your serum price tier.",
  },
] as const;

const LAB_STREAM_SAMPLE =
  "Hi Sarah! Your Vitamin C Serum is in stock in our US warehouse and ships within 24 hours (typically arrives in 2–4 business days).";

/** Specimens of the parts added in README 6.25 to 6.37, and of the parts they extended. */
export function PartsLab() {
  const [step, setStep] = useState<(typeof STEPS)[number]["id"]>("rules");
  const [days, setDays] = useState<string[]>(["mon", "wed", "gone"]);
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(true);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [panesOpen, setPanesOpen] = useState(false);
  const [asideOpen, setAsideOpen] = useState(true);
  const [paneTab, setPaneTab] = useState("thread");
  const [asideTab, setAsideTab] = useState("facts");
  const [region, setRegion] = useState("us");
  const [template, setTemplate] = useState("Hi {{name}}, thanks for your order.");
  const [traceState, setTraceState] = useState<TkSignalTraceState>("thinking");
  const [collapsibleOpen, setCollapsibleOpen] = useState(true);
  const [motionStep, setMotionStep] = useState(1);
  const [queueItems, setQueueItems] = useState([
    { id: "q1", label: "Products synced (48)" },
    { id: "q2", label: "Unread buyer inquiries (12)" },
    { id: "q3", label: "Pending sample requests (37)" },
  ]);
  const [tickerValue, setTickerValue] = useState(1248);
  const [streamRun, setStreamRun] = useState(0);
  const [chatAdopted, setChatAdopted] = useState(false);
  const [triageIndex, setTriageIndex] = useState(0);
  const [triageExit, setTriageExit] = useState<TkTriageExitDirection>("approve");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [lastCommandLabel, setLastCommandLabel] = useState("None yet");

  const currentTriageCard = LAB_TRIAGE_CARDS[triageIndex] ?? null;
  const paletteItems: readonly TkCommandItem[] = [
    {
      id: "lab-triage",
      group: "Workbenches",
      label: "Open Affiliate Focus Triage",
      description: "Review pending sample requests one creator at a time",
      keywords: ["sample", "affiliate", "creator", "triage"],
      shortcut: "A / R",
      badge: "Focus",
      icon: <Users size={15} strokeWidth={1.75} />,
      onSelect: () => setLastCommandLabel("Open Affiliate Focus Triage"),
    },
    {
      id: "lab-cs",
      group: "Workbenches",
      label: "Customer Service Inbox",
      description: "Inspect buyer threads and AI reply drafts",
      keywords: ["cs", "inbox", "buyer", "reply"],
      shortcut: "Tab",
      icon: <MessageSquare size={15} strokeWidth={1.75} />,
      onSelect: () => setLastCommandLabel("Customer Service Inbox"),
    },
    {
      id: "lab-onboarding",
      group: "Quick Actions",
      label: "Replay Store Diagnostic",
      description: "Re-run read-only 5-step diagnostic preview",
      keywords: ["diagnostic", "onboarding", "preview"],
      badge: "AI",
      icon: <Activity size={15} strokeWidth={1.75} />,
      onSelect: () => setLastCommandLabel("Replay Store Diagnostic"),
    },
  ];

  function handleLabTriage(direction: TkTriageExitDirection) {
    setTriageExit(direction);
    setTriageIndex((prev) => prev + 1);
  }

  return (
    <section id="parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>09</span>
        <div>
          <h2>Added parts</h2>
          <p>
            Steps, chips, form row, modal panes, progress, chart colours, and the extensions of the
            checkbox, text area, field errors, metric, badge and table (README 6.25 to 6.30).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkSection
          title="Steps"
          description="Where the seller is in a fixed sequence. Without onSelect the steps are plain text; with it each is a button."
          variant="raised"
        >
          <TkFormStack>
            <TkSteps label="Setup steps, read only" steps={STEPS} current="replies" />
            <TkSteps
              label="Setup steps"
              steps={STEPS}
              current={step}
              onSelect={(id) => setStep(id as typeof step)}
            />
            <div className="tk-design-lab-steps-narrow">
              <TkSteps
                label="Setup steps, narrow"
                steps={STEPS}
                current="rules"
                onSelect={() => {}}
              />
            </div>
            <TkCluster>
              <TkButton variant="secondary" onClick={() => setStepsOpen(true)}>
                Open a dialog with steps
              </TkButton>
            </TkCluster>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Chip select"
          description="Any of these, from a short list. Ids only; a selected id that is no longer an option keeps a warning."
          variant="raised"
        >
          <TkFormStack>
            <TkChipSelect
              label="Open days"
              hint="Pick every day the AI replies."
              options={DAYS}
              selectedIds={days}
              onChange={setDays}
              summary={`${days.length} selected`}
              warning="One selected day no longer exists. Pick again to remove it."
            />
            <TkChipSelect
              label="Open days, in a filter bar"
              labelInfo="Matches a creator who is active on any selected day."
              options={DAYS}
              selectedIds={["tue"]}
              onChange={() => {}}
              disabled
            />
            <TkChipSelect
              label="Tags"
              options={[]}
              selectedIds={[]}
              onChange={() => {}}
              emptyLabel="No tags yet. Add one in settings."
            />
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Form row and field messages"
          description="Fields on one line share their label line and control line. An error shows first and the hint stays under it."
          variant="raised"
        >
          <TkFormStack>
            <TkFormRow>
              <TkField label="Minimum orders" width="sm" defaultValue="5" hint="Whole numbers." />
              <TkField
                label="Maximum orders"
                width="sm"
                defaultValue="900"
                error="Must be at most 500."
                hint="Whole numbers, up to 500."
              />
            </TkFormRow>
            <TkFormRow columns={3}>
              <TkField label="From" type="date" />
              <TkField label="To" type="date" />
              <TkChoiceSelect
                label="Region"
                error="Pick a region."
                hint="Where orders ship from."
                value=""
                onChange={() => undefined}
                placeholder="Choose"
                options={[{ value: "us", label: "United States" }]}
              />
            </TkFormRow>
            <TkChoiceSelect
              label="Ship from"
              value={region}
              onChange={setRegion}
              options={REGIONS}
              width="md"
              error="Not available for this shop."
              hint="Choose where orders ship from."
            />
            <TkTextArea
              label="Reply template"
              value={template}
              onChange={(event) => setTemplate(event.target.value)}
              labelAction={
                <TkButton size="sm" variant="ghost" onClick={() => setTemplate("")}>
                  Reset to default
                </TkButton>
              }
              error="Replace {{name}} before saving."
              hint="Up to 500 characters."
              size="sm"
            />
            <TkTextArea
              label="Account text (read only)"
              value="Set by the account owner."
              onChange={() => {}}
              readOnly
              size="sm"
            />
            <TkField
              label="Account id (read only)"
              value="acct_2f81"
              readOnly
              onChange={() => {}}
              width="md"
            />
            <TkCheckbox
              label="Tell me when a creator replies"
              description="One message a day, at 9:00, with every reply since the last one."
              checked={notify}
              onChange={setNotify}
            />
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Progress, and numbers with a bar"
          description="One determinate bar. A metric can carry one, and its change takes a tone."
          variant="raised"
        >
          <TkFormStack>
            <TkProgress label="Messages sent today" value={32} max={80} valueText="32 / 80" />
            <TkProgress label="Quota used" value={0.72} valueText="72%" tone="warning" />
            <TkProgress label="Over the limit" value={1} tone="danger" valueText="100%" />
            <TkProgress label="Imported" value={0.5} tone="success" size="sm" />
            <TkStatGrid>
              <TkMetric
                label="Messages today"
                value="32"
                delta="+12% vs yesterday"
                progress={{ value: 32, max: 80, label: "Messages today of 80" }}
                note="Limit 80 a day"
              />
              <TkMetric
                label="Quota used"
                value="92%"
                delta="Close to the limit"
                deltaTone="warning"
                progress={{ value: 0.92, tone: "warning", label: "Quota used" }}
                note="Resets Monday"
              />
              <TkMetric
                label="Refunds"
                value="40"
                delta="+9% vs last week"
                deltaTone="danger"
                note="Last 7 days"
              />
              <TkMetric label="Exchanges" value="12" delta="No change" deltaTone="neutral" />
            </TkStatGrid>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Badge title and busy table"
          description="A plain badge explains itself with a title. A refreshing table dims its rows and shows a moving bar."
          variant="raised"
        >
          <TkFormStack>
            <TkCluster>
              <TkBadge tone="success" title="Last synced 2 minutes ago">
                Synced
              </TkBadge>
              <TkButton size="sm" variant="secondary" onClick={() => setBusy((value) => !value)}>
                {busy ? "Stop refreshing" : "Refresh"}
              </TkButton>
            </TkCluster>
            <TkPanel padding="none" clip>
              <TkTableFrame variant="embedded" busy={busy}>
                <table>
                  <thead>
                    <tr>
                      <th>Shop</th>
                      <th className="tk-v1-table-cell-numeric">Orders</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROWS.map(([shop, orders], rowIndex) => (
                      <tr
                        key={shop}
                        className={rowIndex === 0 ? "tk-v1-row-keyboard-focus" : undefined}
                      >
                        <td>{shop}</td>
                        <td className="tk-v1-table-cell-numeric">{orders}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TkTableFrame>
            </TkPanel>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Chart colours"
          description="Eight series colours in a fixed order. A state uses the status colours with a label, never a series slot. A ninth series is folded into Other by the caller."
          variant="raised"
        >
          <TkFormStack>
            <TkCluster gap="md">
              {SERIES_NAMES.map((name, index) => (
                <TkCluster key={name}>
                  <TkChartSwatch color={tkChartSeriesColor(index)} />
                  <TkText tone="secondary">{name}</TkText>
                </TkCluster>
              ))}
            </TkCluster>
            <TkCluster gap="md">
              <TkCluster>
                <TkChartSwatch color={TK_CHART_COLOR.reference} dashed />
                <TkText tone="secondary">Last week (reference, dashed)</TkText>
              </TkCluster>
              <TkCluster>
                <TkChartSwatch color={TK_CHART_STATUS.success} />
                <TkText tone="secondary">On time</TkText>
              </TkCluster>
              <TkCluster>
                <TkChartSwatch color={TK_CHART_STATUS.warning} />
                <TkText tone="secondary">Late</TkText>
              </TkCluster>
              <TkCluster>
                <TkChartSwatch color={TK_CHART_STATUS.danger} />
                <TkText tone="secondary">Failed</TkText>
              </TkCluster>
            </TkCluster>
            <svg
              className="tk-design-lab-chart"
              viewBox="0 0 300 100"
              role="img"
              aria-label="Sample line chart"
            >
              {[20, 45, 70, 95].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="300"
                  y1={y}
                  y2={y}
                  stroke={TK_CHART_COLOR.grid}
                  strokeWidth="1"
                />
              ))}
              <rect x="150" y="0" width="60" height="95" fill={TK_CHART_COLOR.band} opacity="0.7" />
              {SAMPLE_LINES.map((values, index) => (
                <polyline
                  key={SERIES_NAMES[index]}
                  fill="none"
                  stroke={TK_CHART_SERIES[index]}
                  strokeWidth="2"
                  points={values.map((value, i) => `${i * 50},${95 - value}`).join(" ")}
                />
              ))}
              <polyline
                fill="none"
                stroke={TK_CHART_COLOR.reference}
                strokeWidth="2"
                strokeDasharray="4 3"
                points={[26, 30, 31, 36, 40, 44, 46]
                  .map((value, i) => `${i * 50},${95 - value}`)
                  .join(" ")}
              />
            </svg>
            <TkChartShareBar
              segments={[
                { key: "a", share: 40, color: tkChartSeriesColor(0), title: "Support: 40%" },
                { key: "b", share: 25, color: tkChartSeriesColor(1), title: "New: 25%" },
                { key: "c", share: 20, color: tkChartSeriesColor(2), title: "Resolved: 20%" },
                { key: "d", share: 15, color: tkChartSeriesColor(3), title: "Waiting: 15%" },
              ]}
            />
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Modal panes"
          description="A record detail with a context column beside a work column, each scrolling on its own. The page keeps the button that shows or hides the context column."
          variant="raised"
        >
          <TkButton variant="secondary" onClick={() => setPanesOpen(true)}>
            Open a record detail
          </TkButton>
        </TkSection>

        <TkSection
          title="Skeleton placeholders"
          description="Geometry-matched first-load placeholders (README 6.31) that mirror real metrics, tables, conversations, key-value facts and cards."
          variant="raised"
        >
          <TkFormStack>
            <TkStatGrid minItemWidth="sm">
              <TkSkeleton variant="metric" label="Loading KPI metrics" />
              <TkSkeleton variant="metric" />
              <TkSkeleton variant="metric" />
            </TkStatGrid>
            <TkTableFrame>
              <table>
                <thead>
                  <tr>
                    <th>Shop</th>
                    <th>Market</th>
                    <th>Status</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  <TkSkeleton variant="table-row" rows={2} columns={4} />
                </tbody>
              </table>
            </TkTableFrame>
            <TkSkeleton variant="kv" rows={2} />
            <TkSkeleton variant="thread" rows={2} />
            <TkSkeleton variant="card" />
          </TkFormStack>
        </TkSection>

        <TkSection
          title="AI signal trace"
          description="Six documented AI lifecycle states (README 6.32 & 7) expressed with a thin signal line and explicit verbs instead of spinners or sparkles."
          variant="raised"
        >
          <TkFormStack>
            <TkSegmented
              label="Preview AI signal state"
              size="sm"
              value={traceState}
              onChange={(next) => setTraceState(next as TkSignalTraceState)}
              items={[
                { id: "idle", label: "Idle" },
                { id: "thinking", label: "Thinking" },
                { id: "acting", label: "Acting" },
                { id: "awaiting_approval", label: "Approval" },
                { id: "complete", label: "Complete" },
                { id: "failed", label: "Failed" },
              ]}
            />
            <TkSignalTrace
              state={traceState}
              label={
                traceState === "idle"
                  ? "AI standing by"
                  : traceState === "thinking"
                    ? "Cross-checking 3 order and logistics records"
                    : traceState === "acting"
                      ? "Drafting localized buyer reply"
                      : traceState === "awaiting_approval"
                        ? "Refund exceeds store cap ($118.50)"
                        : traceState === "complete"
                          ? "Store diagnostic ready"
                          : "Could not reach TikTok Shop API"
              }
              detail={
                traceState === "acting"
                  ? "Using product warranty facts · read-only preview"
                  : traceState === "failed"
                    ? "Token expired for this shop."
                    : undefined
              }
              progress={traceState === "acting" ? "2 / 5" : undefined}
              actions={
                traceState === "awaiting_approval" ? (
                  <>
                    <TkButton size="sm" variant="secondary" onClick={() => setTraceState("idle")}>
                      Hold
                    </TkButton>
                    <TkButton size="sm" variant="primary" onClick={() => setTraceState("complete")}>
                      Approve
                    </TkButton>
                  </>
                ) : traceState === "failed" ? (
                  <TkButton size="sm" variant="secondary" onClick={() => setTraceState("thinking")}>
                    Retry
                  </TkButton>
                ) : undefined
              }
            />
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Brand marks"
          description="The one Google mark for sign-in (README 6.40). Brand colours are theme-independent tokens, so it reads the same in Light and Dark."
          variant="raised"
        >
          <TkCluster>
            <TkGoogleMark />
            <TkGoogleMark size={32} />
          </TkCluster>
        </TkSection>

        <TkSection
          title="Collapsible, step transition and short queues"
          description="CSS grid-row disclosure (README 6.33) and motion-backed step/queue transitions (README 6.34)."
          variant="raised"
        >
          <TkFormStack>
            <TkCluster>
              <TkButton
                size="sm"
                variant="secondary"
                aria-expanded={collapsibleOpen}
                aria-controls="lab-collapsible-demo"
                onClick={() => setCollapsibleOpen((v) => !v)}
              >
                {collapsibleOpen ? "Hide disclosure" : "Show disclosure"}
              </TkButton>
              <TkButton
                size="sm"
                variant="secondary"
                onClick={() => setMotionStep((s) => (s === 1 ? 2 : 1))}
              >
                Switch step ({motionStep}/2)
              </TkButton>
              <TkButton
                size="sm"
                variant="secondary"
                onClick={() =>
                  setQueueItems((prev) =>
                    prev.length > 1
                      ? prev.slice(1)
                      : [
                          { id: "q1", label: "Products synced (48)" },
                          { id: "q2", label: "Unread buyer inquiries (12)" },
                          { id: "q3", label: "Pending sample requests (37)" },
                        ],
                  )
                }
              >
                {queueItems.length > 1 ? "Pop queue item" : "Reset queue"}
              </TkButton>
            </TkCluster>

            <TkCollapsible id="lab-collapsible-demo" open={collapsibleOpen}>
              <TkText tone="secondary" as="p">
                Discloses smoothly without measuring heights or leaving hidden controls in the tab
                order.
              </TkText>
            </TkCollapsible>

            <TkStepTransition stepKey={motionStep} direction={motionStep === 2 ? 1 : -1}>
              <TkPanel variant="subtle" padding="sm">
                <TkText tone="default" as="p">
                  {motionStep === 1
                    ? "Step 1: Select market and authorize your TikTok Shop."
                    : "Step 2: Review 5-second diagnostic and read-only AI reply preview."}
                </TkText>
              </TkPanel>
            </TkStepTransition>

            <TkAnimatedQueue animateInitial>
              {queueItems.map((item, idx) => (
                <TkAnimatedQueueItem key={item.id} index={idx}>
                  <TkBadge tone="neutral">{item.label}</TkBadge>
                </TkAnimatedQueueItem>
              ))}
            </TkAnimatedQueue>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Keyboard hints, number ticker and streaming chat preview"
          description="Tabular counters, keyboard shortcut badges, staggered items and read-only bilingual chat preview bubbles (README 6.36)."
          variant="raised"
        >
          <TkFormStack>
            <TkCluster>
              <TkKbd>⌘K</TkKbd>
              <TkKbd subtle>Esc</TkKbd>
              <TkButton size="sm" variant="primary" onClick={() => setTickerValue((v) => v + 125)}>
                Increment ticker <TkKbd>⌘↵</TkKbd>
              </TkButton>
              <TkText tone="default">
                <strong>
                  GMV:{" "}
                  <TkNumberTicker
                    value={tickerValue}
                    format={(v) => `$${Math.round(v).toLocaleString()}`}
                  />
                </strong>
              </TkText>
            </TkCluster>

            <TkStaggerGroup>
              <TkCluster>
                <TkStaggerItem index={0}>
                  <TkBadge tone="info">Stagger item 1</TkBadge>
                </TkStaggerItem>
                <TkStaggerItem index={1}>
                  <TkBadge tone="accent">Stagger item 2</TkBadge>
                </TkStaggerItem>
                <TkStaggerItem index={2}>
                  <TkBadge tone="success">Stagger item 3</TkBadge>
                </TkStaggerItem>
              </TkCluster>
            </TkStaggerGroup>

            <div className="tk-v1-chat-preview">
              <div className="tk-v1-chat-bubble tk-v1-chat-bubble-buyer">
                <div className="tk-v1-chat-meta">
                  <span>Buyer · Sarah M.</span>
                  <span>2m ago</span>
                </div>
                <div>Is the Vitamin C Serum shipping from the US warehouse?</div>
                <div className="tk-v1-chat-translation">译文：维C精华是从美国仓发货吗？</div>
              </div>
              <div
                className={`tk-v1-chat-bubble ${chatAdopted ? "tk-v1-chat-bubble-sent" : "tk-v1-chat-bubble-ai"}`}
              >
                <div className="tk-v1-chat-meta">
                  <span>{chatAdopted ? "Sandbox reply confirmed" : "AI suggested reply"}</span>
                  <TkBadge tone={chatAdopted ? "success" : "accent"}>
                    {chatAdopted ? "Adopted" : "Read-only draft"}
                  </TkBadge>
                </div>
                <div>
                  <TkStreamingText key={streamRun} text={LAB_STREAM_SAMPLE} />
                </div>
                <div className="tk-v1-chat-translation">
                  译文：您好 Sarah！维C精华美国本地仓现货，24 小时内发出（预计 2–4 个工作日送达）。
                </div>
              </div>
            </div>

            <TkCluster>
              <TkButton size="sm" variant="secondary" onClick={() => setStreamRun((v) => v + 1)}>
                Replay stream
              </TkButton>
              <TkButton
                size="sm"
                variant={chatAdopted ? "secondary" : "primary"}
                onClick={() => setChatAdopted((v) => !v)}
              >
                {chatAdopted ? "Reset draft state" : "Simulate adopt reply"}
              </TkButton>
            </TkCluster>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Single-card triage stack and command palette"
          description="Spring-driven sample triage deck (`TkTriageStack`) and portal command palette (`TkCommandPalette`, README 6.36–6.37)."
          variant="raised"
        >
          <TkFormStack>
            <div className="tk-v1-triage-progress">
              <span>
                Reviewed <TkNumberTicker value={Math.min(triageIndex, LAB_TRIAGE_CARDS.length)} /> /{" "}
                {LAB_TRIAGE_CARDS.length} creators
              </span>
              <TkBadge tone="accent">Focus triage</TkBadge>
            </div>

            {currentTriageCard ? (
              <TkTriageStack itemKey={currentTriageCard.id} exitDirection={triageExit}>
                <div className="tk-v1-triage-card">
                  <div className="tk-v1-triage-card-head">
                    <div>
                      <strong>{currentTriageCard.name}</strong>{" "}
                      <TkText tone="muted">{currentTriageCard.handle}</TkText>
                    </div>
                    <TkBadge tone="success">AI recommended</TkBadge>
                  </div>
                  <div className="tk-v1-triage-metrics">
                    <div className="tk-v1-triage-metric">
                      <span>30d GMV</span>
                      <strong>{currentTriageCard.gmv}</strong>
                    </div>
                    <div className="tk-v1-triage-metric">
                      <span>Fulfillment</span>
                      <strong>{currentTriageCard.fulfillment}</strong>
                    </div>
                    <div className="tk-v1-triage-metric">
                      <span>Avg views</span>
                      <strong>{currentTriageCard.avgViews}</strong>
                    </div>
                  </div>
                  <div className="tk-v1-triage-reason">{currentTriageCard.reason}</div>
                  <div className="tk-v1-triage-actions">
                    <TkButton size="sm" variant="primary" onClick={() => handleLabTriage("approve")}>
                      Approve <TkKbd>A</TkKbd>
                    </TkButton>
                    <TkButton size="sm" variant="secondary" onClick={() => handleLabTriage("reject")}>
                      Decline <TkKbd subtle>R</TkKbd>
                    </TkButton>
                    <TkButton size="sm" variant="ghost" onClick={() => handleLabTriage("skip")}>
                      Skip <TkKbd subtle>S</TkKbd>
                    </TkButton>
                  </div>
                </div>
              </TkTriageStack>
            ) : (
              <div className="tk-v1-triage-complete">
                <TkSignalTrace state="complete" label="All sample cards triaged" />
                <TkCluster>
                  <TkButton size="sm" variant="secondary" onClick={() => setTriageIndex(0)}>
                    Reset triage deck
                  </TkButton>
                </TkCluster>
              </div>
            )}

            <div className="tk-v1-triage-shortcut-bar">
              <span>
                <TkKbd>A</TkKbd> Approve
              </span>
              <span>
                <TkKbd>R</TkKbd> Decline
              </span>
              <span>
                <TkKbd>S</TkKbd> Skip
              </span>
            </div>

            <TkCluster>
              <TkCommandTrigger
                label="Quick commands"
                shortcut="⌘K"
                onClick={() => setPaletteOpen(true)}
              />
              <TkCommandTrigger
                label="Quick commands"
                shortcut="⌘K"
                collapsed
                icon={<Command size={15} strokeWidth={1.75} />}
                onClick={() => setPaletteOpen(true)}
              />
              <TkText tone="muted">Last command: {lastCommandLabel}</TkText>
            </TkCluster>
          </TkFormStack>
        </TkSection>
      </div>

      <TkCommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={paletteItems}
        placeholder="Search workbenches and actions..."
        emptyText="No matching commands."
        searchLabel="Design lab command palette"
        footerHints={[
          { keyLabel: "↑↓", label: "Navigate" },
          { keyLabel: "↵", label: "Select" },
          { keyLabel: "Esc", label: "Close" },
        ]}
      />

      <TkModal
        isOpen={stepsOpen}
        onClose={() => setStepsOpen(false)}
        title="Quick start"
        size="lg"
        padding="none"
        hideHeader
      >
        <TkModalHeader title="Quick start" description="Four steps to go live." />
        <TkModalSteps
          label="Quick start steps"
          steps={STEPS}
          current={step}
          onSelect={(id) => setStep(id as typeof step)}
        />
        <TkModalBody scroll>
          <TkFormStack>
            <TkField label="Shop name" width="md" defaultValue="Lumen Home" />
            <TkFormRow>
              <TkField label="Opens" type="time" defaultValue="09:00" />
              <TkField label="Closes" type="time" defaultValue="18:00" />
            </TkFormRow>
          </TkFormStack>
        </TkModalBody>
        <TkModalFooter
          cancel={
            <TkButton variant="secondary" onClick={() => setStepsOpen(false)}>
              Back
            </TkButton>
          }
          primary={
            <TkButton variant="primary" onClick={() => setStepsOpen(false)}>
              Next
            </TkButton>
          }
        />
      </TkModal>

      <TkModal
        isOpen={panesOpen}
        onClose={() => setPanesOpen(false)}
        title="@studio.mika"
        size="2xl"
        padding="none"
        hideHeader
      >
        <TkModalHeader
          title="@studio.mika"
          meta={<TkBadge tone="success">Collaborating</TkBadge>}
          actions={
            <TkButton size="sm" variant="secondary" onClick={() => setAsideOpen((value) => !value)}>
              {asideOpen ? "Hide details" : "Show details"}
            </TkButton>
          }
        />
        <TkModalPanes
          aside={
            <TkKeyValueList
              items={[
                { label: "Followers", value: "184k" },
                { label: "Region", value: "United States" },
                { label: "Owner", value: "Dana (BD)" },
                { label: "Last reply", value: "2 hours ago" },
              ]}
            />
          }
          asideLabel="Creator details"
          asideOpen={asideOpen}
          asideTabs={
            <TkTabs
              label="Details"
              value={asideTab}
              onChange={setAsideTab}
              items={[
                { id: "facts", label: "Facts" },
                { id: "notes", label: "Notes" },
              ]}
            />
          }
          tabs={
            <TkTabs
              label="Record"
              value={paneTab}
              onChange={setPaneTab}
              items={[
                { id: "thread", label: "Conversation" },
                { id: "samples", label: "Samples" },
                { id: "orders", label: "Orders" },
              ]}
            />
          }
        >
          <TkFormStack>
            <TkText tone="secondary" as="p">
              The conversation, samples and orders of this creator scroll here, on their own.
            </TkText>
            {Array.from({ length: 14 }, (_, index) => (
              <TkText key={index} tone="muted" as="p">
                Message {index + 1}: thanks for the sample, the video goes live on Friday.
              </TkText>
            ))}
          </TkFormStack>
        </TkModalPanes>
        <TkModalFooter
          primary={
            <TkButton variant="primary" onClick={() => setPanesOpen(false)}>
              Done
            </TkButton>
          }
        />
      </TkModal>
    </section>
  );
}
