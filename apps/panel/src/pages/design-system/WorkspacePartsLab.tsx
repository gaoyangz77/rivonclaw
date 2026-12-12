import { useState } from "react";
import { Info } from "lucide-react";
import {
  TkAnchoredPopover,
  TkAnchoredPopoverBody,
  TkAnchoredPopoverHead,
  TkAnchoredPopoverSection,
  TkBadge,
  TkButton,
  TkChatMessage,
  TkChatThread,
  TkChatTranslation,
  TkCopyChip,
  TkDisclosureCard,
  TkEventItem,
  TkEventLine,
  TkEventList,
  TkFactRow,
  TkInboxRow,
  TkLineItem,
  TkLineItemList,
  TkLineThumb,
  TkMediaFrame,
  TkMediaThumb,
  TkMetric,
  TkNoticeBody,
  TkPanel,
  TkSplitResizer,
  TkSplitWorkspace,
  TkSplitWorkspaceList,
  TkStatGrid,
  TkSwitchPill,
  TkWorkspaceBar,
  TkWorkspaceBarControls,
} from "../../components/design-system/index.js";

const PICTURE =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='%23c9d6e8'/%3E%3C/svg%3E";

/** Design Lab section 26: the conversation workspace parts (README 6.70). */
export function WorkspacePartsLab() {
  const [active, setActive] = useState("sonia");
  const [open, setOpen] = useState(true);
  const [aiOn, setAiOn] = useState(true);
  const [copied, setCopied] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);

  return (
    <section id="workspace-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>26</span>
        <div>
          <h2>Conversation workspace: list, thread, popovers and lines</h2>
          <p>
            The split shell with its list and divider, the inbox row, the labelled switch, the card
            that hangs from a button, copyable facts, order lines, event rows, media thumbnails and
            the confirmation body (README 6.70).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkPanel variant="framed" padding="none" clip>
          <TkWorkspaceBar>
            <span>All conversations 18</span>
            <TkWorkspaceBarControls>
              <TkButton size="sm">Filters</TkButton>
            </TkWorkspaceBarControls>
          </TkWorkspaceBar>
          <TkSplitWorkspace className="tk-design-lab-workspace">
            <TkSplitWorkspaceList
              footer={<span className="tk-design-lab-workspace-footer">1–2 of 2</span>}
            >
              <TkInboxRow
                active={active === "sonia"}
                onSelect={() => setActive("sonia")}
                meta="Brightloom US"
                time="Nov 30, 22:25"
                title="Sonia W."
                preview="Understood. I have filed a refund request for the order"
                badges={
                  <>
                    <TkBadge tone="warning" onClick={() => {}} aria-label="Open hand-off">
                      Hand-off
                    </TkBadge>
                    <TkBadge tone="danger">Waiting</TkBadge>
                  </>
                }
              />
              <TkInboxRow
                active={active === "devon"}
                onSelect={() => setActive("devon")}
                meta="Brightloom US"
                time="Nov 28, 21:31"
                title="Devon K."
                preview="Done — return 772140000000110104 is open"
                badges={<TkBadge tone="danger">Bad review</TkBadge>}
              />
            </TkSplitWorkspaceList>
            <TkSplitResizer aria-label="Resize the list" aria-valuenow={320} aria-valuemin={280} aria-valuemax={620} />
            <div className="tk-design-lab-workspace-detail">
              <div className="tk-design-lab-workspace-tools">
                <TkSwitchPill checked={aiOn} label={aiOn ? "AI on" : "AI off"} onClick={() => setAiOn((v) => !v)} />
                <TkAnchoredPopover
                  anchor="order"
                  open={open}
                  width="md"
                  trigger={
                    <TkButton size="sm" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
                      Order
                    </TkButton>
                  }
                >
                  <TkAnchoredPopoverHead title="Orders · 1" />
                  <TkAnchoredPopoverBody>
                    <TkAnchoredPopoverSection title="Items (1)">
                      <TkLineItemList as="div">
                        <TkLineItem
                          as="div"
                          thumb={<TkLineThumb>·</TkLineThumb>}
                          trailing={<small>US$49.99</small>}
                        >
                          <strong>Brightloom Sunrise Wake-Up Lamp</strong>
                          <span>BL-SUNRISE-01</span>
                          <TkCopyChip tone="plain" copied={copied} onClick={() => setCopied(true)}>
                            Seller SKU BL-SUNRISE-01
                          </TkCopyChip>
                        </TkLineItem>
                      </TkLineItemList>
                    </TkAnchoredPopoverSection>
                    <TkAnchoredPopoverSection title="Shipping">
                      <TkFactRow label="Tracking no." value="NLP4820061148US" onCopy={() => setCopied(true)} copied={copied} />
                      <TkEventList>
                        <TkEventItem time="Nov 20, 01:00">
                          Delivered.
                          <TkEventLine>Left at the front door</TkEventLine>
                        </TkEventItem>
                      </TkEventList>
                    </TkAnchoredPopoverSection>
                    <TkAnchoredPopoverSection title="After-sales (1)">
                      <TkDisclosureCard
                        expanded={returnOpen}
                        onToggle={() => setReturnOpen((v) => !v)}
                        title="Refund only"
                        badge={<TkBadge tone="warning">Awaiting seller</TkBadge>}
                        figure="US$134.97"
                        meta="Dec 1, 01:00"
                      >
                        Cracked lamp diffuser
                      </TkDisclosureCard>
                    </TkAnchoredPopoverSection>
                  </TkAnchoredPopoverBody>
                </TkAnchoredPopover>
              </div>
              <TkChatThread bare>
                <TkChatMessage side="start" fit="content" meta={<><span>Sonia W.</span><time>22:00</time></>} text="Two of the three things in my order are faulty." />
                <TkChatMessage side="end" fit="content" meta={<><span>Brightloom Home</span><time>22:05</time></>} text="Can you send a photo of the cracked diffuser?">
                  <TkChatTranslation label="Translation">Kannst du ein Foto schicken?</TkChatTranslation>
                </TkChatMessage>
                <TkChatMessage side="start" fit="media" meta={<span>Sonia W.</span>}>
                  <TkMediaFrame>
                    <img src={PICTURE} alt="" />
                  </TkMediaFrame>
                </TkChatMessage>
                <TkChatMessage side="center" tone="note" text="The buyer started a return" />
                <TkChatMessage side="start" tone="summary" heading="Summary" headingMeta="Nov 30, 22:30" foot="Based on 12 messages">
                  The buyer wants a full refund for a cracked diffuser.
                </TkChatMessage>
              </TkChatThread>
            </div>
          </TkSplitWorkspace>
        </TkPanel>

        <TkPanel variant="framed" padding="md">
          <TkStatGrid minItemWidth="sm">
            <TkMetric tone="danger" label="Bad reviews" value={1} />
            <TkMetric label="Lowest rating" value="2 stars" />
          </TkStatGrid>
          <div className="tk-design-lab-workspace-row">
            <TkBadge tone="warning" size="lg" aside="View" onClick={() => {}}>
              Hand-off
            </TkBadge>
            <TkBadge tone="danger" size="lg" count={2} onClick={() => {}}>
              Bad review
            </TkBadge>
            <TkMediaThumb as="a" href="#workspace-parts" aria-label="Photo">
              <img src={PICTURE} alt="" />
            </TkMediaThumb>
            <TkMediaThumb as="button" type="button" play duration="0:12" aria-label="Video" />
            <TkMediaThumb placeholder role="img" aria-label="Hidden">
              <span aria-hidden="true">?</span>
            </TkMediaThumb>
          </div>
        </TkPanel>

        <TkPanel variant="framed" padding="md">
          <TkNoticeBody
            tone="danger"
            icon={<Info size={18} />}
            title="End this conversation?"
            extra={<TkFactRow variant="plain" label="Conversation" value="749512...00106" />}
          >
            End it only after the buyer's questions are handled.
          </TkNoticeBody>
          <TkNoticeBody tone="warning" icon={<Info size={18} />} title="Close the hand-off request?">
            The buyer stays in the conversation.
          </TkNoticeBody>
        </TkPanel>
      </div>
    </section>
  );
}
