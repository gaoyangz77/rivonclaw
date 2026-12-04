import { useState } from "react";
import {
  TkBadge,
  TkButton,
  TkCheckbox,
  TkChoiceCards,
  TkCluster,
  TkItemList,
  TkItemListRow,
  TkMasterDetail,
  TkPanel,
  TkPanelBody,
  TkSection,
  TkSelectableList,
  TkSelectableListItem,
  TkSelectionBar,
  TkTableFrame,
  TkText,
  TkTextArea,
  TkTextPreview,
} from "../../components/design-system/index.js";

const SOURCES = [
  { value: "follow", title: "Follow account", description: "Use the account setting as is" },
  { value: "append", title: "Append", description: "Account setting plus this shop's addition" },
  { value: "own", title: "Own", description: "This shop's own text only" },
] as const;

const GROUPS = [
  { id: "prompt", title: "Business prompt", status: "12 follow · 2 exceptions" },
  { id: "greeting", title: "Greeting", status: "Not set" },
] as const;

const SHOPS = ["Lumen Home", "Harbor Kitchen", "Meadow Textiles"] as const;

/** Specimens of the structure patterns: choice, selection, master-detail, long text, preview. */
export function StructurePatternsLab() {
  const [source, setSource] = useState<(typeof SOURCES)[number]["value"]>("append");
  const [group, setGroup] = useState<(typeof GROUPS)[number]["id"]>("prompt");
  const [draft, setDraft] = useState("Ships on Fridays.");
  const [open, setOpen] = useState(false);
  const [marked, setMarked] = useState<readonly string[]>(["Lumen Home"]);

  return (
    <section id="structure" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>07</span>
        <div>
          <h2>Structure patterns</h2>
          <p>Choice cards, selectable list, master-detail, text area, preview, cluster, checkbox, selection bar.</p>
        </div>
      </div>

      <div className="tk-design-lab-showcase">
        <TkSection
          title="Choice cards"
          description="A radio group whose options need a sentence each."
          variant="raised"
        >
          <TkChoiceCards label="Source" options={SOURCES} value={source} onChange={setSource} />
        </TkSection>

        <TkSection
          title="Text area with counter"
          description="Same label, hint and error contract as the single-line field."
          variant="raised"
        >
          <TkTextArea
            label="Addition"
            hint="Appended after the account setting."
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={200}
            showCount
            rows={4}
          />
        </TkSection>

        <TkSection
          title="Master-detail with a selectable list"
          description="Stacks below 900px; the current row is aria-current."
          variant="raised"
        >
          <TkMasterDetail
            master={
              <TkPanel padding="none" role="navigation" aria-label="Setting groups">
                <TkPanelBody>
                  <TkSelectableList>
                    {GROUPS.map((entry) => (
                      <TkSelectableListItem
                        key={entry.id}
                        title={entry.title}
                        description={entry.status}
                        selected={entry.id === group}
                        onSelect={() => setGroup(entry.id)}
                      />
                    ))}
                  </TkSelectableList>
                </TkPanelBody>
              </TkPanel>
            }
          >
            <TkPanel>
              <TkCluster>
                <TkBadge tone="success">12 following</TkBadge>
                <TkBadge tone="warning" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
                  2 failed
                </TkBadge>
                <TkText tone="muted">Shops update within a minute.</TkText>
              </TkCluster>
            </TkPanel>
          </TkMasterDetail>
        </TkSection>

        <TkSection
          title="Item list and text preview"
          description="Records with a trailing action; labelled read-only blocks."
          variant="raised"
        >
          <TkItemList>
            <TkItemListRow
              title="Windboss Benessere"
              description="Reply in the buyer's language and keep answers short."
              action={<TkButton size="sm">Use</TkButton>}
            />
            <TkItemListRow title="Northside Outfitters" action={<TkButton size="sm">Use</TkButton>} />
          </TkItemList>
          <TkTextPreview
            label="What the AI will receive"
            sections={[
              { id: "platform", label: "Platform", hint: "Fixed by TK Copilot", text: "Be polite." },
              { id: "account", label: "Account", text: "Reply in the buyer's language." },
              { id: "addition", label: "Addition", text: draft },
            ]}
          />
        </TkSection>
        <TkSection
          title="Checkbox and selection bar"
          description="Rows are marked for a later action; the bar reports the selection and offers the actions."
          variant="raised"
        >
          {marked.length > 0 && (
            <TkSelectionBar
              label="Selected shops"
              summary={`${marked.length} of ${SHOPS.length} shops selected`}
              actions={
                <>
                  <TkButton size="sm" onClick={() => setMarked(SHOPS)}>
                    Select all {SHOPS.length} shops
                  </TkButton>
                  <TkButton size="sm" variant="danger">
                    Follow account setting
                  </TkButton>
                  <TkButton size="sm" variant="ghost" onClick={() => setMarked([])}>
                    Clear selection
                  </TkButton>
                </>
              }
            />
          )}
          <TkTableFrame>
            <table>
              <thead>
                <tr>
                  <th>
                    <TkCheckbox
                      label="Select all shops"
                      hideLabel
                      checked={marked.length === SHOPS.length}
                      indeterminate={marked.length > 0}
                      onChange={(checked) => setMarked(checked ? SHOPS : [])}
                    />
                  </th>
                  <th>Shop</th>
                </tr>
              </thead>
              <tbody>
                {SHOPS.map((shop) => (
                  <tr key={shop}>
                    <td>
                      <TkCheckbox
                        label={`Select ${shop}`}
                        hideLabel
                        checked={marked.includes(shop)}
                        onChange={(checked) =>
                          setMarked(checked ? [...marked, shop] : marked.filter((name) => name !== shop))
                        }
                      />
                    </td>
                    <td>{shop}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TkTableFrame>
        </TkSection>
      </div>
    </section>
  );
}
