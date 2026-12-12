import { useState } from "react";
import {
  TkAccessCard,
  TkBadge,
  TkButton,
  TkChartKey,
  TkChartTooltip,
  TkImageSlot,
  TkLinkBox,
  TkNumberedStep,
  TkProductLine,
  TkQrImage,
  TkTableChildRow,
  TkTableDetailRow,
  TkTableFrame,
  TkTableGroupRow,
  TkTableMoreRow,
  TkText,
  tkProductLineText,
} from "../../components/design-system/index.js";

function TableRowSpecimen() {
  const [open, setOpen] = useState(true);
  return (
    <TkTableFrame nowrap stickyHeader>
      <table>
        <thead>
          <tr>
            <th>Account</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <TkTableGroupRow colSpan={2} expanded={open} onToggle={() => setOpen((value) => !value)}>
            <strong>Brightloom group</strong> · 2 accounts
          </TkTableGroupRow>
          {open ? (
            <>
              <TkTableChildRow>
                <td>Brightloom US</td>
                <td>Active</td>
              </TkTableChildRow>
              <TkTableChildRow>
                <td>Brightloom Home</td>
                <td>Active</td>
              </TkTableChildRow>
              <TkTableDetailRow colSpan={2} indent>
                <TkText tone="muted">Detail shown under the row it belongs to.</TkText>
              </TkTableDetailRow>
              <TkTableMoreRow colSpan={2}>
                <button type="button">Load more</button>
              </TkTableMoreRow>
            </>
          ) : null}
        </tbody>
      </table>
    </TkTableFrame>
  );
}

/** A wide table whose last column (deadline and row action) stays at the frame's right edge. */
function PinnedEndSpecimen() {
  const rows = [
    ["Maya Morning Routine", "Brightloom Home", "Sunrise Wake-Up Lamp", "Expires in 2 days"],
    ["The Rowan House", "Brightloom Home", "Glow Desk Bar", "Deadline passed, waiting for TikTok"],
    ["Nina Home Edit", "Brightloom Home", "Sunrise Wake-Up Lamp", "—"],
  ];
  return (
    <TkTableFrame nowrap stickyEnd stickyHeader data-specimen="table-sticky-end">
      <table className="tk-design-lab-pinned-table">
        <thead>
          <tr>
            <th>Creator</th>
            <th>Shop</th>
            <th>Product</th>
            <th>Source</th>
            <th>Orders</th>
            <th>Expiry</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([creator, shop, product, expiry]) => (
            <tr key={creator}>
              <td>{creator}</td>
              <td>{shop}</td>
              <td>{product}</td>
              <td>Creator list</td>
              <td>12</td>
              <td>
                <TkText tone="secondary" size="micro" strong>
                  {expiry}
                </TkText>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </TkTableFrame>
  );
}

export function TableRowPartsLab() {
  return (
    <section id="table-row-parts" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>30</span>
        <div>
          <h2>Table rows, product lines, image slots, chart cards and steps</h2>
          <p>
            The group row with its tree-guided children, the product identity line, the image slot,
            the chart key and tooltip, the numbered hand-off steps (README 6.73), and a wide table
            whose last column stays at the right edge (README 6.6).
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TableRowSpecimen />
        <PinnedEndSpecimen />

        <div>
          <TkProductLine
            media={<TkImageSlot status="empty" />}
            data-specimen="product-line-md"
          >
            <strong className={tkProductLineText.title}>Brightloom Sunrise Wake-Up Lamp</strong>
            <span className={tkProductLineText.meta}>
              <span>SKU ·</span>
              <span className={tkProductLineText.metaValue}>BL-SUNRISE-01</span>
            </span>
          </TkProductLine>
          <TkProductLine size="sm" media={<TkImageSlot status="failed" />}>
            <span className={tkProductLineText.primary}>
              <span className={tkProductLineText.sku}>BL-SUNRISE-01</span>
              <span className={tkProductLineText.count}>+2</span>
            </span>
            <span className={tkProductLineText.name}>Sunrise lamp</span>
          </TkProductLine>
          <TkImageSlot status="failed" size="lg">
            Could not load
          </TkImageSlot>
        </div>

        <div>
          <TkChartKey color="var(--tk-v1-chart-1)">Brightloom US</TkChartKey>
          <TkChartTooltip
            title="Dec 1"
            rows={[
              { key: "a", label: "Orders", value: "128" },
              { key: "b", label: "Refunds", value: "4" },
            ]}
          />
        </div>

        <div>
          <TkAccessCard
            title="Customer service"
            status={<TkBadge tone="success">Active</TkBadge>}
            facts={[
              { label: "Source", value: "Subscription" },
              { label: "Valid until", value: "Dec 5, 2026, 01:00" },
            ]}
            actions={<TkButton size="sm">Change payment method</TkButton>}
          />
          <TkAccessCard
            variant="inline"
            title="Customer service, unlimited"
            status={<TkBadge tone="warning">Needs activation</TkBadge>}
            note="Unlimited customer service for this shop, $29/month."
            actions={<TkButton size="sm" variant="primary">Subscribe</TkButton>}
          />
          <TkQrImage alt="Payment code" placeholder="Loading" />
        </div>

        <div>
          <TkNumberedStep number={1}>Open this link in your browser</TkNumberedStep>
          <TkLinkBox actions={<span>Copy</span>}>https://example.com/authorize?state=abc123</TkLinkBox>
          <TkNumberedStep number={2}>Wait for the authorization to finish</TkNumberedStep>
        </div>
      </div>
    </section>
  );
}
