import { useState } from "react";
import { Download } from "lucide-react";
import {
  TkBadge,
  TkButton,
  TkCellStack,
  TkCheckbox,
  TkCluster,
  TkDropZone,
  TkOptionGrid,
  TkPanel,
  TkPanelBody,
  TkText,
  TkTreeGroup,
  TkTreeList,
  TkTreeNode,
  TkTreeRow,
} from "../../components/design-system/index.js";

const SHOPS = ["Brightloom US", "Brightloom Home", "Lumen Kitchen", "Lumen Pets", "Northwind"];
const REGIONS = ["US", "GB", "DE", "FR", "ES", "IT", "JP", "ID"];

function ReportsTo({ value }: { value: string }) {
  return (
    <>
      <span>Reports to</span>
      <TkBadge>{value}</TkBadge>
    </>
  );
}

function TreeSpecimen() {
  return (
    <TkTreeList>
      <TkTreeNode>
        <TkTreeRow
          identity={
            <>
              <TkBadge tone="info">Team lead</TkBadge>
              <TkCellStack primary="Morgan Reyes" secondary="2 reports" />
            </>
          }
          controls={<ReportsTo value="No one" />}
          actions={
            <TkButton variant="ghost" size="sm">
              Edit
            </TkButton>
          }
        />
        <TkTreeList nested>
          <TkTreeNode>
            <TkTreeRow
              identity={
                <>
                  <TkBadge tone="info">Team lead</TkBadge>
                  <TkCellStack primary="Priya Shah" />
                </>
              }
              controls={<ReportsTo value="Morgan Reyes" />}
            />
            <TkTreeList nested>
              <TkTreeNode>
                <TkTreeRow
                  identity={
                    <>
                      <TkBadge tone="neutral">BD</TkBadge>
                      <TkCellStack primary="Avery" />
                    </>
                  }
                  controls={<ReportsTo value="Priya Shah" />}
                />
              </TkTreeNode>
            </TkTreeList>
          </TkTreeNode>
        </TkTreeList>
      </TkTreeNode>
    </TkTreeList>
  );
}

function OptionGridSpecimen() {
  const [shops, setShops] = useState<string[]>(["Brightloom US"]);
  const [regions, setRegions] = useState<string[]>(["US", "DE"]);
  const toggle = (list: string[], set: (next: string[]) => void, item: string, on: boolean) =>
    set(on ? [...list, item] : list.filter((entry) => entry !== item));
  return (
    <TkPanel variant="subtle" padding="sm">
      <TkText as="p" tone="muted" size="supporting">
        Shops, one name each
      </TkText>
      <TkOptionGrid as="ul">
        {SHOPS.map((shop) => (
          <li key={shop}>
            <TkCheckbox
              label={shop}
              checked={shops.includes(shop)}
              onChange={(on) => toggle(shops, setShops, shop, on)}
            />
          </li>
        ))}
      </TkOptionGrid>
      <TkText as="p" tone="muted" size="supporting">
        Regions, short codes
      </TkText>
      <TkOptionGrid minWidth="xs">
        {REGIONS.map((region) => (
          <TkCheckbox
            key={region}
            label={region}
            checked={regions.includes(region)}
            onChange={(on) => toggle(regions, setRegions, region, on)}
          />
        ))}
      </TkOptionGrid>
    </TkPanel>
  );
}

/** Design Lab section 16: tree, drop zone, option grid, text value styles and panel dividers. */
export function TreeFilePartsLab() {
  return (
    <section id="tree-file-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>16</span>
        <div>
          <h2>Trees, file drops, option grids and value styles</h2>
          <p>
            The hierarchy of a team, the area a file is dropped on, the grid of short checkbox
            options, the copyable value and the account panel's divided and danger rows (README 6.55
            to 6.58).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkPanel variant="framed" padding="md">
          <TkTreeGroup title="Team structure" count="3 people">
            <TreeSpecimen />
          </TkTreeGroup>
        </TkPanel>

        <TkDropZone
          icon={<Download />}
          title="Drop a spreadsheet here"
          description="One sheet, up to 5,000 rows. The first row holds the column names."
          action={<TkButton variant="secondary">Choose a file</TkButton>}
          hint=".xlsx · .xls · .csv"
        />
        <TkDropZone icon={<Download />} title="Reading the file" busy />

        <OptionGridSpecimen />

        <TkPanel variant="framed" padding="none" clip>
          <TkPanelBody>
            <TkText as="strong" strong>
              maria@example.com
            </TkText>
          </TkPanelBody>
          <TkPanelBody divided>
            <TkCluster as="ul" aria-label="Scope">
              <li>
                <TkBadge>Orders</TkBadge>
              </li>
              <li>
                <TkBadge>Creators</TkBadge>
              </li>
            </TkCluster>
          </TkPanelBody>
          <TkPanelBody divided>
            <TkText as="p" tone="muted" size="supporting">
              Temporary password, shown once
            </TkText>
            <TkText mono breakAnywhere selectAll>
              Kq7-mZ2p-Rw9x-Lt4c
            </TkText>
          </TkPanelBody>
          <TkPanelBody divided tone="danger">
            <TkText as="strong" strong>
              Remove this login
            </TkText>
            <TkText tone="danger" size="supporting">
              The BD can no longer sign in.
            </TkText>
          </TkPanelBody>
        </TkPanel>
      </div>
    </section>
  );
}
