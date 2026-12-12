import { useState } from "react";
import {
  TkBadge,
  TkButton,
  TkChatMessage,
  TkChatRefCard,
  TkChatRefStack,
  TkChatThread,
  TkCellStack,
  TkCopyChip,
  TkDecisionLead,
  TkImagePreview,
  TkInset,
  TkPanel,
  TkPersonCell,
  TkProductGallery,
  TkProductSummary,
  TkProductSummaryCover,
  TkProductSummaryTitle,
  TkRecordCard,
  TkRecordCardFoot,
  TkRecordCardHead,
  TkRecordName,
  TkRoundAvatar,
  TkStack,
  TkStackedBadge,
  TkText,
  TkTimeline,
  TkTimelineGap,
  TkTimelineItem,
} from "../../components/design-system/index.js";

const PICTURE =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='88'%3E%3Crect width='88' height='88' fill='%23c9d6e8'/%3E%3C/svg%3E";

/** Design Lab section 20: records shown inside records (README 6.64 to 6.67). */
export function RecordPartsLab() {
  const [selected, setSelected] = useState("front");
  const [previewOpen, setPreviewOpen] = useState(false);
  return (
    <section id="record-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>20</span>
        <div>
          <h2>Cards, insets, timelines, chats and product summaries</h2>
          <p>
            The parts a record page is built from: the card with its head and decision bar, the tinted
            inset, the id chip, the round avatar, the timeline, the conversation and the product
            shown inside another record (README 6.64 to 6.67).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkRecordCard>
          <TkRecordCardHead>
            <TkRoundAvatar name="Maya" size="md" />
            <div>
              <TkRecordName>Maya · Morning Routine</TkRecordName>
              <TkText as="div" tone="muted" size="supporting">
                @maya.routine · US
              </TkText>
            </div>
            <TkStackedBadge tone="warning" detail="Open collaboration">
              Active
            </TkStackedBadge>
          </TkRecordCardHead>
          <TkInset as="section" tone="info" padding="sm">
            <TkText as="div" tone="secondary" size="supporting" preserveBreaks>
              {"Hi Maya, we would love to send you the cleanser.\nCan you share your address?"}
            </TkText>
          </TkInset>
          <TkRecordCardFoot>
            <TkCopyChip tone="muted">sys_72f1</TkCopyChip>
            <TkCopyChip tone="accent">70123456789</TkCopyChip>
            <TkButton variant="primary" size="sm">
              Approve
            </TkButton>
          </TkRecordCardFoot>
        </TkRecordCard>

        <TkPanel variant="framed" padding="md">
          <TkStack gap="sm">
            {(["surface", "subtle", "accent", "info", "success", "warning", "danger"] as const).map(
              (tone) => (
                <TkInset key={tone} tone={tone} padding="sm">
                  <TkText as="div" size="supporting">
                    {tone}
                  </TkText>
                </TkInset>
              ),
            )}
            <TkInset dashed padding="sm">
              <TkText as="div" tone="muted" size="supporting">
                dashed: nothing here yet
              </TkText>
            </TkInset>
          </TkStack>
        </TkPanel>

        <TkPanel variant="framed" padding="md">
          <TkTimeline>
            <TkTimelineItem meta="Creator · 09:12">
              <TkInset padding="sm">Asked for a sample of the cleanser.</TkInset>
            </TkTimelineItem>
            <TkTimelineGap>3 days later</TkTimelineGap>
            <TkTimelineItem current meta="AI · 09:40">
              <TkInset padding="sm">Approved the application.</TkInset>
            </TkTimelineItem>
          </TkTimeline>
        </TkPanel>

        <TkChatThread>
          <TkChatMessage side="start" meta="Creator · 09:12" text="Can I get the red one?">
            <TkChatRefStack>
              <TkChatRefCard tone="product" leading={<img src={PICTURE} alt="" />}>
                <strong>Product</strong>
                <span>Daily cleanser</span>
              </TkChatRefCard>
            </TkChatRefStack>
          </TkChatMessage>
          <TkChatMessage side="end" meta="Seller · 09:15" text="Yes, it ships tomorrow." />
          <TkChatMessage side="center" meta="System" text="Sample application approved." />
        </TkChatThread>

        <TkPanel variant="framed" padding="md">
          <TkStack gap="sm">
            <TkProductSummary
              label="Related product"
              cover={
                <TkProductSummaryCover onEnlarge={() => setPreviewOpen(true)} enlargeLabel="Enlarge">
                  <img src={PICTURE} alt="" />
                </TkProductSummaryCover>
              }
            >
              <TkProductSummaryTitle>Daily cleanser with a very long name that wraps</TkProductSummaryTitle>
              <TkBadge tone="success">$12.00</TkBadge>
            </TkProductSummary>
            <TkProductSummary label="Related product" missing cover={<TkProductSummaryCover />}>
              <TkText tone="muted">No product yet</TkText>
            </TkProductSummary>
            <TkProductGallery
              primary={<img src={PICTURE} alt="" />}
              thumbs={["front", "back"].map((key) => ({
                key,
                label: key,
                selected: selected === key,
                onSelect: () => setSelected(key),
                image: <img src={PICTURE} alt="" />,
              }))}
            />
          </TkStack>
        </TkPanel>
      </div>

      <TkPanel variant="subtle" padding="md">
        <TkStack gap="md">
          <TkDecisionLead
            aria-label="Creator figures"
            title="Creator performance"
            items={[
              { id: "followers", label: "Followers", value: "8.4万" },
              { id: "views", label: "Average views", value: "3.1万" },
            ]}
          />
          <TkPersonCell name="Maya · Morning Routine" detail="@maya.routine" />
          <TkCellStack nowrap primary="01:00" secondary="Dec 1" />
          <TkText tone="warning">Waiting 11 days</TkText>
          <TkText tone="accent">Open collaboration</TkText>
        </TkStack>
      </TkPanel>

      {previewOpen ? (
        <TkImagePreview onClose={() => setPreviewOpen(false)} label="Product picture" closeLabel="Close">
          <img src={PICTURE} alt="" />
        </TkImagePreview>
      ) : null}
    </section>
  );
}
