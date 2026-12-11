import { Check, Info, Shield, Sparkles, Store, Target, User } from "lucide-react";
import {
  TkBadge,
  TkBarRow,
  TkButton,
  TkChartDonut,
  TkChartHistogram,
  TkChartLegend,
  TkChartShareList,
  TkDecisionBundle,
  TkDecisionCell,
  TkDecisionFacts,
  TkDecisionReason,
  TkDecisionRow,
  TkFigureBadge,
  TkIconTile,
  TkLiveDot,
  TkMetric,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkQrCard,
  TkQrPanel,
  TkQrSuccess,
  TkSelectableList,
  TkSelectableListItem,
  TkStatGrid,
  TkTag,
  TkText,
} from "../../components/design-system/index.js";

const SHARES = [
  { key: "video", share: 0.62, label: "Video", valueText: "62%" },
  { key: "live", share: 0.28, label: "Live", valueText: "28%" },
  { key: "showcase", share: 0.07, label: "Showcase", valueText: "7%" },
];

const BUCKETS = [
  { key: "0-5", label: "0-5" },
  { key: "5-20", label: "5-20" },
  { key: "20+", label: "20+" },
];

function RailSpecimen() {
  return (
    <TkPanel variant="subtle" padding="none">
      <TkPanelBody padding="sm">
        <TkSelectableList layout="rail" aria-label="Subjects">
          <TkSelectableListItem
            selected
            onSelect={() => {}}
            title="All shops"
            description="Model ready"
            icon={
              <TkIconTile tone="accent" size="sm">
                <User />
              </TkIconTile>
            }
            trailing={<Check />}
          />
          <TkSelectableListItem
            selected={false}
            muted
            onSelect={() => {}}
            title="Northwind"
            description="No model yet"
            icon={
              <TkIconTile tone="accent" size="sm">
                <Store />
              </TkIconTile>
            }
            trailing={<Info />}
          />
        </TkSelectableList>
      </TkPanelBody>
    </TkPanel>
  );
}

function ChartSpecimen() {
  return (
    <TkPanel padding="none">
      <TkPanelHeader title="Where the sales come from" />
      <TkPanelBody>
        <div className="tk-design-lab-share-chart">
          <TkChartDonut segments={SHARES} label="Sales by channel" summary="Video 62%, Live 28%, Showcase 7%" />
          <TkChartShareList segments={SHARES} />
        </div>
        <TkChartLegend
          items={[
            { key: "actual", label: "Past approvals", tone: "accent", count: "1,204" },
            { key: "model", label: "AI picks", tone: "success", count: "980" },
          ]}
        />
        <TkChartHistogram
          label="Sales buckets"
          groups={BUCKETS}
          series={[
            { key: "actual", tone: "accent", values: [0.5, 0.35, 0.15], titles: ["Past 0-5: 50%", "Past 5-20: 35%", "Past 20+: 15%"] },
            { key: "model", tone: "success", values: [0.2, 0.4, 0.4], titles: ["AI 0-5: 20%", "AI 5-20: 40%", "AI 20+: 40%"] },
          ]}
        />
      </TkPanelBody>
    </TkPanel>
  );
}

/** Design Lab section 17: tags, comparison parts, charts, decision bundle and pairing flow. */
export function IntelligencePartsLab() {
  return (
    <section id="intelligence-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>17</span>
        <div>
          <h2>Tags, comparisons, charts, decision bundles and device pairing</h2>
          <p>
            The labels stuck on a record, the head-to-head bars and figure badge, the share and
            distribution charts, the bundle of decisions approved together and the QR pairing flow
            (README 6.59 to 6.62), with the rail layout of the selectable list and the metric and
            panel extensions they rely on.
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkPanel variant="framed" padding="md">
          <div className="tk-design-lab-share-chart">
            <TkTag>VIP</TkTag>
            <TkTag tone="warning" title="A system flag">
              Do not contact
            </TkTag>
            <TkTag onEdit={() => {}} editLabel="Rename" onRemove={() => {}} removeLabel="Remove">
              Summer
            </TkTag>
            <TkTag dashed title="Two more">
              +2
            </TkTag>
            <TkBadge dashed>+3</TkBadge>
          </div>
        </TkPanel>

        <RailSpecimen />

        <TkPanel padding="none">
          <TkPanelHeader
            eyebrow="Brightloom US"
            title="The AI beats the baseline"
            description="Same budget, same applications."
            actions={<TkFigureBadge value="+19.4%" caption="Same budget" />}
          />
          <TkPanelBody>
            <div className="tk-design-lab-share-chart">
              <TkBarRow icon={<Sparkles />} label="AI picks" value="4,071.0" share={100} />
              <TkBarRow icon={<User />} label="Staff picks" value="3,410.0" share={84} tone="neutral" />
              <TkBarRow icon={<Target />} label="Qualified" value="120" share={40} />
              <TkBarRow icon={<Shield />} label="Protected" value="12" share={8} tone="neutral" />
            </div>
            <TkStatGrid minItemWidth="sm">
              <TkMetric label="Chance of beating" labelInfo="How likely the AI is better." value="90%" valueTone="success" />
              <TkMetric
                label="Data foundation"
                value={<TkBadge tone="info">Strong</TkBadge>}
                highlight
                notes={["Based on 1,204 approvals", "Updated today"]}
              />
            </TkStatGrid>
          </TkPanelBody>
        </TkPanel>

        <ChartSpecimen />

        <TkPanel variant="subtle" tone="accent" padding="sm">
          <TkText strong tone="secondary" size="supporting">
            Prediction comparison
          </TkText>
          <TkStatGrid minItemWidth="xs">
            <TkMetric label="AI judgment" value="Approve" />
            <TkMetric label="Staff tendency" value="Approve" highlight notes={["Probability 82%"]} />
          </TkStatGrid>
        </TkPanel>

        <TkDecisionBundle
          aria-label="Sample decisions"
          eyebrow="Samples in this action"
          summary="2 samples: 1 approve, 1 reject"
          note="Approving applies to both."
          lead={
            <TkText as="p" tone="muted" size="supporting">
              Creator facts shared by every row
            </TkText>
          }
        >
          <TkDecisionRow
            index={1}
            identity={
              <>
                <TkText strong>Linen throw blanket</TkText>
                <TkDecisionFacts>
                  <span>Application 1042</span>
                  <span>Shop: Brightloom US</span>
                </TkDecisionFacts>
              </>
            }
          >
            <TkDecisionCell tone="signal" label="Expected sales" value="12.4" />
            <TkDecisionCell label="AI decision" detail="The platform executes it">
              <TkBadge tone="success">Approve</TkBadge>
            </TkDecisionCell>
            <TkDecisionCell tone="history" label="Past staff decisions" value="Approve" />
          </TkDecisionRow>
          <TkDecisionRow
            index={2}
            identity={<TkText strong>Ceramic planter</TkText>}
            reason={<TkDecisionReason title="Expected sales too low">Below the bar of 5 units.</TkDecisionReason>}
          >
            <TkDecisionCell tone="signal" label="Expected sales" value="1.8" />
            <TkDecisionCell label="AI decision">
              <TkBadge tone="danger">Reject</TkBadge>
            </TkDecisionCell>
            <TkDecisionCell tone="history" label="Past staff decisions" value="Reject" />
          </TkDecisionRow>
        </TkDecisionBundle>

        <TkQrPanel>
          <div className="tk-design-lab-share-chart">
            <TkLiveDot />
            <TkText strong>Reconnect this WhatsApp account</TkText>
          </div>
          <TkQrCard
            imageAlt="Login QR code"
            unavailableLabel="QR image unavailable"
            steps={["Open WhatsApp on the phone.", "Tap Linked devices.", "Scan this code."]}
            hint="This screen updates once WhatsApp confirms."
            actions={<TkButton variant="secondary" size="sm">Refresh QR code</TkButton>}
          />
        </TkQrPanel>
        <TkQrPanel>
          <TkQrSuccess title="WhatsApp account connected." detail="+1 555 0100" action={<TkButton variant="primary">Done</TkButton>} />
        </TkQrPanel>
      </div>
    </section>
  );
}
