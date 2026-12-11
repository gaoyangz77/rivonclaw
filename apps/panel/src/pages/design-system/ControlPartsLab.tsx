import { useState } from "react";
import { ExternalLink, RefreshCw, ShieldCheck } from "lucide-react";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCheckList,
  TkCheckListItem,
  TkCluster,
  TkEmptyState,
  TkFormRow,
  TkFormStack,
  TkSection,
  TkTagPicker,
  TkText,
} from "../../components/design-system/index.js";

const TAGS = [
  { id: "desk", label: "Desk setup" },
  { id: "light", label: "Lighting" },
  { id: "small", label: "Small spaces" },
  { id: "sleep", label: "Sleep and morning" },
  { id: "home", label: "Home office" },
  { id: "gift", label: "Gift guide" },
  { id: "live", label: "Live selling" },
  { id: "unbox", label: "Unboxing" },
  { id: "budget", label: "Budget pick" },
  { id: "premium", label: "Premium" },
  { id: "season", label: "Seasonal" },
  { id: "repeat", label: "Repeat collaborator" },
  { id: "kitchen", label: "Kitchen" },
  { id: "pets", label: "Pet friendly" },
  { id: "kids", label: "Kids room" },
  { id: "travel", label: "Travel" },
  { id: "fitness", label: "Home fitness" },
  { id: "skin", label: "Skincare routine" },
  { id: "tech", label: "Tech reviews" },
  { id: "cozy", label: "Cozy corner" },
];

const TAG_TEXT = {
  label: "Manual tags",
  searchLabel: "Search tags",
  selectedLabel: "Chosen tags",
  optionsLabel: "Tags to choose from",
  removeLabel: (name: string) => `Remove tag ${name}`,
  emptyLabel: "No tags yet.",
  noMatchLabel: "No tag matches.",
};

function TagPickerSpecimen({ initial }: { initial: string[] }) {
  const [ids, setIds] = useState<string[]>(initial);
  return <TkTagPicker {...TAG_TEXT} options={TAGS} selectedIds={ids} onChange={setIds} />;
}

function CreatableTagPicker() {
  const [options, setOptions] = useState(TAGS.slice(0, 4));
  const [ids, setIds] = useState<string[]>([]);
  return (
    <TkTagPicker
      {...TAG_TEXT}
      options={options}
      selectedIds={ids}
      onChange={setIds}
      onCreate={(name) => {
        const id = `new-${options.length}`;
        setOptions([...options, { id, label: name }]);
        setIds([...ids, id]);
      }}
      createLabel={(name) => `Create tag “${name}”`}
    />
  );
}

export function ControlPartsLab() {
  const [bannerOpen, setBannerOpen] = useState(true);
  const [guideOpen, setGuideOpen] = useState(true);

  return (
    <section id="control-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>12</span>
        <div>
          <h2>Links, notices, waits, tags and checks</h2>
          <p>
            The link button and the button with an address, the dismissible notice with a badge,
            the busy empty state, the tag picker and the check list (README 6.1, 6.9, 6.50, 6.51).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkSection
          title="Link button and button with an address"
          description="A text action inside a sentence, a header or a row; with href the same part is an anchor."
          variant="raised"
        >
          <TkFormStack>
            <TkText as="p" tone="secondary">
              No shop yet?{" "}
              <TkButton variant="link" onClick={() => {}}>
                Start with the read-only demo
              </TkButton>{" "}
              first. Sizes follow the text around them.
            </TkText>
            <TkCluster>
              <TkButton variant="link" size="sm" onClick={() => {}}>
                Skip for now (sm)
              </TkButton>
              <TkButton variant="link" onClick={() => {}}>
                Use the default name (md)
              </TkButton>
              <TkButton variant="link" size="lg" onClick={() => {}}>
                Edit (lg)
              </TkButton>
              <TkButton variant="link" size="sm" leadingIcon={<RefreshCw size={14} />}>
                Refresh the check
              </TkButton>
              <TkButton variant="link" size="sm" disabled>
                Disabled
              </TkButton>
            </TkCluster>
            <TkCluster>
              <TkButton
                href="https://example.com/help"
                target="_blank"
                variant="secondary"
                leadingIcon={<ExternalLink size={14} />}
              >
                Open the guide (new tab)
              </TkButton>
              <TkButton href="#control-parts" variant="primary">
                Primary anchor
              </TkButton>
              <TkButton href="#control-parts" variant="link" size="sm">
                Link anchor
              </TkButton>
              <TkButton href="#control-parts" disabled>
                Disabled anchor
              </TkButton>
            </TkCluster>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Notice with a badge and a dismiss button"
          description="A guide the seller can put away. The page keeps whether it shows; the alert reports the click."
          variant="raised"
        >
          <TkFormStack>
            {bannerOpen ? (
              <TkAlert
                badge={<TkBadge tone="accent" dot>Due soon are highlighted</TkBadge>}
                title="After-sale review"
                actions={
                  <TkButton variant="primary" size="sm">
                    Open the first request
                  </TkButton>
                }
                onDismiss={() => setBannerOpen(false)}
                dismissLabel="Got it, hide this guide"
              >
                Requests waiting for your decision are listed here; the ones close to their
                deadline are highlighted.
              </TkAlert>
            ) : (
              <TkButton size="sm" onClick={() => setBannerOpen(true)}>
                Show the guide again
              </TkButton>
            )}
            {guideOpen ? (
              <TkAlert
                badge={<TkBadge tone="accent">Step 2 of 4</TkBadge>}
                title="Pick the AI that works first"
                onDismiss={() => setGuideOpen(false)}
                dismissLabel="Hide this step"
              >
                You can change this later in the rules page.
              </TkAlert>
            ) : null}
            <TkAlert tone="warning" title="No badge, no dismiss">
              Without either prop the alert is exactly the plain notice.
            </TkAlert>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Busy empty state"
          description="A wait screen: centred, a ring around the mark, announced as a status, with the way out as its action."
          variant="raised"
        >
          <TkEmptyState
            busy
            headingLevel={3}
            icon={<ShieldCheck size={20} strokeWidth={1.75} />}
            title="Finish authorising in the shop browser"
            description="Paste the link in the browser you use for this shop. This window updates by itself."
            action={
              <>
                <TkButton variant="secondary">Cancel</TkButton>
                <TkButton variant="primary">Make a new link</TkButton>
              </>
            }
          />
        </TkSection>

        <TkSection
          title="Tag picker"
          description="Chosen tags stay in view above the search; the choices scroll in a bounded region. Ids only."
          variant="raised"
        >
          <TkFormStack>
            <TkFormRow columns={3}>
              <TagPickerSpecimen initial={["desk", "light", "small"]} />
              <TkTagPicker
                {...TAG_TEXT}
                options={TAGS}
                selectedIds={["desk"]}
                onChange={() => {}}
              />
              <TkTagPicker {...TAG_TEXT} options={[]} selectedIds={[]} onChange={() => {}} />
            </TkFormRow>
            <TkFormRow>
              <CreatableTagPicker />
              <TkTagPicker
                {...TAG_TEXT}
                options={TAGS}
                selectedIds={["gift"]}
                onChange={() => {}}
                disabled
              />
            </TkFormRow>
          </TkFormStack>
        </TkSection>

        <TkSection
          title="Check list"
          description="One sentence per row with a state icon; a badge at the end for a verdict."
          variant="raised"
        >
          <TkFormRow>
            <TkCheckList aria-label="What you can rely on">
              <TkCheckListItem>Authorised through TikTok; we never ask for your password.</TkCheckListItem>
              <TkCheckListItem>Unlink the shop with one click, any time.</TkCheckListItem>
              <TkCheckListItem>
                Connecting a shop turns no AI on; you decide when each one starts.
              </TkCheckListItem>
            </TkCheckList>
            <TkCheckList aria-label="Review result">
              <TkCheckListItem
                state="ok"
                stateLabel="Applied"
                badge={<TkBadge tone="success">Applied as written</TkBadge>}
              >
                Only creators in the United States
              </TkCheckListItem>
              <TkCheckListItem
                state="warning"
                stateLabel="Approximate"
                badge={<TkBadge tone="warning">Close match</TkBadge>}
              >
                Beauty and skincare creators
              </TkCheckListItem>
              <TkCheckListItem
                state="fail"
                stateLabel="Cannot be applied"
                badge={<TkBadge tone="danger">Cannot filter</TkBadge>}
              >
                Creators who post every day
              </TkCheckListItem>
              <TkCheckListItem state="pending" stateLabel="Not checked yet">
                Language of the videos
              </TkCheckListItem>
            </TkCheckList>
          </TkFormRow>
        </TkSection>
      </div>
    </section>
  );
}
