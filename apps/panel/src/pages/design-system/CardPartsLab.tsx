import { useState } from "react";
import { Headset, Sparkles, Store, Users } from "lucide-react";
import {
  TkActionCard,
  TkBadge,
  TkButton,
  TkChoiceCards,
  TkFormStack,
  TkInfoTip,
  TkProductCard,
  TkProductChip,
  TkProductChipGrid,
  TkRecipientPreview,
  TkSection,
} from "../../components/design-system/index.js";

const SOURCES = [
  {
    value: "rules",
    title: "Marketplace rules",
    description: "TikTok finds creators by the published filters, in the order it returns them.",
    note: "No AI · reads no creator performance data",
  },
  {
    value: "ai",
    title: "AI mode",
    description:
      "Before the first invitation, the AI screens creators against your sample approvals.",
    note: "Available for this shop",
    tip: <TkInfoTip label="The AI looks at the samples you approved and rejected before." />,
  },
  {
    value: "list",
    title: "Creator list",
    description: "Upload usernames and contact only those creators; no search, no filters.",
    note: "Known creators match at once, the rest are queued",
    disabled: true,
    disabledReason: "A search plan cannot be changed into a list plan.",
  },
] as const;

const PRODUCTS = [
  { id: "p1", title: "Glow Desk Bar", meta: "$19.00 · ID 1729384756102" },
  { id: "p2", title: "Cloud Mist Humidifier", meta: "$25.00 · ID 1729384756103" },
  { id: "p3", title: "Sunrise Wake-Up Lamp", meta: "$31.00 · ID 1729384756104" },
  { id: "p4", title: "Oak Tray Set", meta: "$37.00 · ID 1729384756105" },
] as const;

/** Specimens of the card parts: choice cards with notes, action cards, product parts, recipient preview. */
export function CardPartsLab() {
  const [source, setSource] = useState<(typeof SOURCES)[number]["value"]>("ai");
  const [picked, setPicked] = useState<string>("p1");

  return (
    <section id="cards" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>10</span>
        <div>
          <h2>Cards and previews</h2>
          <p>
            Choice cards with note, tip and reason, action card, product cover, card and pick tile,
            recipient preview (README 6.10, 6.47 to 6.49).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkSection
          title="Choice cards with note, tip and a disabled reason"
          description="Three sources: a note line, a help tip beside the card, a disabled option that says why."
          variant="raised"
        >
          <TkChoiceCards
            label="Creator source"
            options={SOURCES}
            value={source}
            onChange={setSource}
          />
        </TkSection>

        <TkSection
          title="Action card"
          description="Icon, title, description, status, one action. The recommended card carries the primary action."
          variant="raised"
        >
          <div className="tk-design-lab-card-grid">
            <TkActionCard
              emphasis="primary"
              icon={<Store size={18} />}
              title="Connect your first TikTok shop"
              description="Authorise in about 60 seconds. Start on the free plan and decide later."
              status={
                <TkBadge tone="accent" dot>
                  Step 1
                </TkBadge>
              }
            >
              <TkButton variant="primary">Connect a shop</TkButton>
            </TkActionCard>
            <TkActionCard
              icon={<Headset size={18} />}
              title="Set up AI customer service"
              description="Pick the shop category, write the rules, then decide whether the AI replies."
              status={<TkBadge tone="info">To set up</TkBadge>}
            >
              <TkButton variant="secondary" size="sm">
                Set up in 2 minutes
              </TkButton>
            </TkActionCard>
            <TkActionCard
              state="done"
              icon={<Users size={18} />}
              title="Creator invitation wizard"
              description="Pick a product and the AI writes the invitation, then starts the first campaign."
              status={<TkBadge tone="success">Done</TkBadge>}
            >
              <TkButton variant="secondary" size="sm">
                Create another campaign
              </TkButton>
            </TkActionCard>
          </div>
          <div className="tk-design-lab-card-grid">
            <TkActionCard
              interactive
              icon={<Sparkles size={18} />}
              title="Which orders are late?"
              description="Fills the question into the chat box."
              status={<TkBadge tone="success">Tried</TkBadge>}
              onClick={() => undefined}
            />
            <TkActionCard
              interactive
              busy
              title="Summarise my shop today"
              description="Running. The card is disabled until it finishes."
              onClick={() => undefined}
            />
          </div>
        </TkSection>

        <TkSection
          title="Product cover, card and pick tile"
          description="The cover falls back to a placeholder when the picture is missing, fails, or privacy mode is on."
          variant="raised"
        >
          <TkFormStack>
            <TkProductChipGrid label="Products of this shop">
              {PRODUCTS.map((product) => (
                <TkProductChip
                  key={product.id}
                  title={product.title}
                  meta={[product.meta]}
                  pressed={picked === product.id}
                  onClick={() => setPicked(product.id)}
                />
              ))}
            </TkProductChipGrid>
            <TkProductCard
              title="Brightloom Glow Desk Bar"
              status={<TkBadge tone="success">On sale</TkBadge>}
              meta={[
                "Home > Lamps > Desk lamps · $19.00-$24.00",
                "Verified product data · fetched 12-11 09:12",
              ]}
            />
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Recipient preview"
          description="What the other side will receive, beside the editor that writes it."
          variant="raised"
        >
          <div className="tk-design-lab-card-grid">
            <TkRecipientPreview
              label="What the creator sees in the invitation"
              footnote="Shown with the real shop name; the product card is sent along."
            >
              {
                "Brightloom Home invites you to collaborate\nHi! Brightloom would like to invite you to promote Glow Desk Bar."
              }
            </TkRecipientPreview>
            <TkRecipientPreview
              label="The message the creator receives"
              attachment={
                <TkProductCard
                  size="sm"
                  title="Brightloom Glow Desk Bar"
                  meta={["$19.00 · the product card follows the text"]}
                />
              }
            >
              Hi Mia, I am Mei from Brightloom Home. Your style suits our desk lamp. Samples are
              free.
            </TkRecipientPreview>
          </div>
        </TkSection>
      </div>
    </section>
  );
}
