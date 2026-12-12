import { useState } from "react";
import {
  TkAiBubble,
  TkButton,
  TkCheckGroup,
  TkCheckGroupItem,
  TkCluster,
  TkCodeBlock,
  TkEmbedFrame,
  TkFileRow,
  TkInset,
  TkMediaCard,
  TkPanel,
  TkProse,
  TkSelectableList,
  TkSelectableRow,
  TkStatusDot,
  TkTableFrame,
  TkTagInput,
  TkText,
} from "../../components/design-system/index.js";

const PICTURE =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='%23c9d6e8'/%3E%3C/svg%3E";

const TOOLS = ["List shops", "Get shop", "Query inventory"];

/** Design Lab section 24: the AI chat, the chat list, file rows, tag input, check group and media card (README 6.67 to 6.69). */
export function ChatPartsLab() {
  const [active, setActive] = useState("weekly");
  const [tags, setTags] = useState(["VIP", "US"]);
  const [ticked, setTicked] = useState<string[]>(["List shops"]);
  const [open, setOpen] = useState(true);
  const [mediaOpen, setMediaOpen] = useState(false);
  const toggle = (tool: string) =>
    setTicked((current) =>
      current.includes(tool) ? current.filter((item) => item !== tool) : [...current, tool],
    );

  return (
    <section id="chat-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>24</span>
        <div>
          <h2>AI chat, file rows, tag input, check groups and media cards</h2>
          <p>
            The bubbles and Markdown of the AI chat, the chat list row, the file row in its three
            sizes, the tag field, the grouped checkbox list, and the compact media row of a
            rich-text document (README 6.67 to 6.69).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkPanel variant="framed" padding="md">
          <TkSelectableList aria-label="Chats">
            <TkSelectableRow
              selected={active === "weekly"}
              onSelect={() => setActive("weekly")}
              actions={
                <TkButton size="sm" variant="ghost">
                  …
                </TkButton>
              }
            >
              <TkStatusDot tone="muted" aria-label="Pinned" />
              <TkText truncate>Weekly report for Brightloom US</TkText>
              <TkStatusDot tone="accent" role="status" aria-label="Working" />
            </TkSelectableRow>
            <TkSelectableRow
              selected={active === "long"}
              onSelect={() => setActive("long")}
              actions={
                <TkButton size="sm" variant="ghost">
                  …
                </TkButton>
              }
            >
              <TkText truncate>
                A very long conversation title that is cut at the end of the row
              </TkText>
            </TkSelectableRow>
          </TkSelectableList>
        </TkPanel>

        <TkPanel variant="framed" padding="md">
          <TkCluster gap="md">
            <TkText size="supporting" tone="secondary">
              <TkStatusDot tone="success" /> Done
            </TkText>
            <TkText size="supporting" tone="secondary">
              <TkStatusDot tone="danger" /> Failed
            </TkText>
          </TkCluster>
          <TkAiBubble role="user">Pull the last 7 days report.</TkAiBubble>
          <TkAiBubble role="assistant">
            <TkProse streaming>
              <p>
                Here is the <strong>summary</strong> with <code>inline code</code> and a{" "}
                <a href="https://example.com">link</a>.
              </p>
              <ul>
                <li>Orders: 1,284</li>
                <li>Refund rate: 2.1%</li>
              </ul>
              <TkCodeBlock copyText='{ "gmv": 48210 }' copyLabel="Copy" copiedLabel="Copied">
                <code>{'{ "gmv": 48210 }'}</code>
              </TkCodeBlock>
              <blockquote>Refunds stay below the 3% target.</blockquote>
            </TkProse>
          </TkAiBubble>
        </TkPanel>

        <TkPanel variant="framed" padding="md">
          <TkFileRow
            name="weekly-report.md"
            nameTitle="out/weekly-report.md"
            meta="3.1 KB"
            actions={
              <>
                <TkButton size="sm" variant="ghost">
                  Preview
                </TkButton>
                <TkButton size="sm" variant="ghost">
                  Download
                </TkButton>
              </>
            }
          />
          <TkCluster as="ul">
            <TkFileRow
              as="li"
              variant="chip"
              name="photo-notes.txt"
              meta="1 KB"
              actions={
                <TkButton size="sm" variant="ghost">
                  Remove
                </TkButton>
              }
            />
            <TkFileRow
              as="li"
              variant="chip"
              tone="danger"
              name="huge.bin"
              meta="Too large"
              actions={
                <TkButton size="sm" variant="ghost">
                  Remove
                </TkButton>
              }
            />
          </TkCluster>
          <TkFileRow
            variant="tile"
            leading={<img alt="" src={PICTURE} />}
            actions={
              <TkButton size="sm" variant="ghost">
                Remove
              </TkButton>
            }
          >
            <span>damaged-diffuser.png · 1 KB</span>
            <span role="status">Uploading</span>
          </TkFileRow>
          <TkTableFrame compact nowrap>
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>This week</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>GMV</td>
                  <td>48,210</td>
                </tr>
              </tbody>
            </table>
          </TkTableFrame>
          <TkText as="pre" mono size="supporting" preserveBreaks>
            {"plain text line one\nline two"}
          </TkText>
          <TkEmbedFrame title="Blank document" src="about:blank" />
        </TkPanel>

        <TkPanel variant="framed" padding="md">
          <TkTagInput
            tags={tags}
            onChange={setTags}
            placeholder="Add a tag"
            removeLabel={(tag) => `Remove ${tag}`}
            aria-label="Tags"
          />
          <TkCheckGroup
            label="Shop tools"
            count={`${ticked.length}/${TOOLS.length}`}
            checked={ticked.length === TOOLS.length}
            indeterminate={ticked.length > 0 && ticked.length < TOOLS.length}
            onCheckedChange={(on) => setTicked(on ? TOOLS : [])}
            checkboxLabel="Select all Shop tools"
            expanded={open}
            onExpandedChange={setOpen}
          >
            {TOOLS.map((tool) => (
              <TkCheckGroupItem
                key={tool}
                label={tool}
                checked={ticked.includes(tool)}
                onChange={() => toggle(tool)}
              />
            ))}
            <TkCheckGroupItem label="Retired tool" checked onChange={() => undefined} unavailable />
          </TkCheckGroup>
          <TkMediaCard
            kind="IMAGE"
            thumb={<img alt="" src={PICTURE} />}
            name="lamp-front.png"
            meta="Image · 239 KB"
            actionLabel={mediaOpen ? "Collapse" : "Preview"}
            expanded={mediaOpen}
            onToggle={() => setMediaOpen((value) => !value)}
          >
            <img alt="lamp-front.png" src={PICTURE} />
          </TkMediaCard>
          <TkInset dashed padding="md">
            <TkText size="supporting" tone="muted">
              This media is no longer available.
            </TkText>
          </TkInset>
        </TkPanel>
      </div>
    </section>
  );
}
