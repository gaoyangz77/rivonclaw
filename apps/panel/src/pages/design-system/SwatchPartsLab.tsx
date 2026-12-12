import { useState } from "react";
import {
  TkActionTile,
  TkActionZone,
  TkBadge,
  TkButton,
  TkFactTile,
  TkInteractiveTableRow,
  TkNestedGroup,
  TkSwatchPicker,
  TkTableFrame,
  TkTableSortLabel,
  TkTableSpacerRow,
  TkTableSummaryRow,
  TkTableToggle,
  type TkSwatchOption,
} from "../../components/design-system/index.js";

const OPTIONS: readonly TkSwatchOption[] = [
  { value: "blue", label: "Blue", tone: "blue" },
  { value: "orange", label: "Orange", tone: "orange" },
  { value: "emerald", label: "Emerald", tone: "emerald" },
  { value: "rose", label: "Rose", tone: "rose" },
  { value: "violet", label: "Violet", tone: "violet" },
  { value: "gold", label: "Gold", tone: "gold" },
  { value: "crimson", label: "Crimson", tone: "crimson" },
  { value: "tiffany", label: "Tiffany", tone: "tiffany" },
  { value: "gray", label: "Gray", tone: "gray" },
];

function BillingTilesSpecimen() {
  return (
    <div>
      <TkFactTile label="Valid until" value="Dec 19, 2026" />
      <TkActionTile active onActivate={() => {}} aria-label="Customer service">
        <TkBadge tone="success">Active</TkBadge>
      </TkActionTile>
      <TkNestedGroup>
        <TkActionTile onActivate={() => {}} aria-label="Inventory">
          <TkBadge tone="neutral">Not subscribed</TkBadge>
        </TkActionTile>
      </TkNestedGroup>
      <TkActionZone
        tone="danger"
        title="Cancel the subscription"
        description="It stays on until Dec 19."
        action={<TkButton variant="danger">Cancel</TkButton>}
      />
    </div>
  );
}

function ShopRowsSpecimen() {
  const [open, setOpen] = useState(true);
  return (
    <TkTableFrame>
      <table>
        <thead>
          <tr>
            <th aria-sort="ascending">
              <TkTableSortLabel>Name</TkTableSortLabel>
            </th>
            <th>Authorised</th>
          </tr>
        </thead>
        <tbody>
          <TkTableSummaryRow>
            <td>
              <TkTableToggle expanded={open} onClick={() => setOpen((value) => !value)}>
                Brightloom <TkBadge tone="neutral">2 shops</TkBadge>
              </TkTableToggle>
            </td>
            <td>
              <TkBadge tone="success">2/2 authorised</TkBadge>
            </td>
          </TkTableSummaryRow>
          {open ? (
            <>
              <TkInteractiveTableRow child onActivate={() => {}}>
                <td>Brightloom US</td>
                <td>Authorised</td>
              </TkInteractiveTableRow>
              <TkInteractiveTableRow child onActivate={() => {}}>
                <td>Brightloom Home</td>
                <td>Authorised</td>
              </TkInteractiveTableRow>
            </>
          ) : null}
          <TkTableSpacerRow colSpan={2} />
          <TkInteractiveTableRow onActivate={() => {}}>
            <td>Lumen Studio</td>
            <td>Authorised</td>
          </TkInteractiveTableRow>
        </tbody>
      </table>
    </TkTableFrame>
  );
}

export function SwatchPartsLab() {
  const [value, setValue] = useState("blue");
  return (
    <section id="swatch-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>32</span>
        <div>
          <h2>Swatch picker, shop-table rows and billing tiles</h2>
          <p>
            A choice of one accent colour as round swatches, a table group that is itself a row
            (README 6.75) and the billing tiles (README 6.76).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkSwatchPicker label="Accent colour" options={OPTIONS} value={value} onChange={setValue} />
        <TkSwatchPicker
          label="Accent colour, disabled"
          options={OPTIONS}
          value="rose"
          onChange={() => {}}
          disabled
        />
        <ShopRowsSpecimen />
        <BillingTilesSpecimen />
      </div>
    </section>
  );
}
