import { useState } from "react";
import { CloseIcon } from "../../components/icons.js";
import {
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkField,
  TkFilterBar,
  TkFormGroup,
  TkFormStack,
  TkIconButton,
  TkKeyValueList,
  TkMetric,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkPagination,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkSegmented,
  TkStatGrid,
  TkTableFrame,
  TkText,
  type TkKeyValueItem,
} from "../../components/design-system/index.js";

const TOTAL = 143;
const PAGE_SIZES = [20, 50, 100] as const;

const SHOP_OPTIONS = [
  { value: "", label: "All shops" },
  { value: "lumen", label: "Lumen Home" },
  { value: "harbor", label: "Harbor Kitchen" },
];
const RATING_OPTIONS = [
  { value: "", label: "Any rating" },
  { value: "1", label: "1 star" },
  { value: "2", label: "2 stars" },
];
const STATUS_OPTIONS = [
  { value: "", label: "Any status" },
  { value: "open", label: "Needs follow-up" },
  { value: "done", label: "Handled" },
];

const REVIEWS = [
  { buyer: "m***a", product: "Linen duvet cover, queen", rating: 1, status: "Needs follow-up" },
  { buyer: "j***n", product: "Cast iron skillet 26 cm", rating: 2, status: "Handled" },
  { buyer: "p***k", product: "Waffle bath towel set", rating: 1, status: "Needs follow-up" },
];

const SHOP_FACTS: TkKeyValueItem[] = [
  { label: "Shop name", value: "Lumen Home Official Store", sensitive: true },
  { label: "Region", value: "Thailand" },
  { label: "Platform", value: "TikTok Shop" },
  { label: "Authorization", value: <TkBadge tone="success">Authorized</TkBadge> },
  { label: "Ads account", value: "Lumen Home – GMV Max (7 accounts)", overflow: "truncate" },
  { label: "Time zone", value: "Asia/Bangkok (UTC+7)" },
  {
    label: "Return address",
    value: "88 Sukhumvit Road, Khlong Toei Nuea, Watthana, Bangkok 10110, Thailand",
    span: "full",
  },
];

/** Specimens of README 6.19: list page, cursor list, dashboard, record detail and form dialog. */
export function PagePatternsLab() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [shop, setShop] = useState("");
  const [rating, setRating] = useState("");
  const [status, setStatus] = useState("");
  const [moreSet, setMoreSet] = useState(false);
  const [cursorPage, setCursorPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [view, setView] = useState("open");

  const pageCount = Math.ceil(TOTAL / pageSize);
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, TOTAL);

  return (
    <section id="page-patterns" className="tk-design-lab-block">
      <div className="tk-design-lab-block-heading">
        <span>08</span>
        <div>
          <h2>Page patterns</h2>
          <p>
            Filter bar, pagination, facts, numbers and dialog parts (README 6.19). Every page is
            built from these, never laid out on its own.
          </p>
        </div>
      </div>

      <div className="tk-design-lab-patterns">
        <TkPanel padding="none" clip>
          <TkPanelHeader
            title="Bad reviews"
            description={`${TOTAL} reviews`}
            actions={<TkButton variant="primary">Export</TkButton>}
          />
          <TkFilterBar
            label="Filter reviews"
            search={<TkField type="search" label="Search" width="lg" placeholder="Order number" />}
            filters={
              <>
                <TkChoiceSelect label="Shop" width="md" value={shop} onChange={setShop} options={SHOP_OPTIONS} />
                <TkChoiceSelect label="Rating" width="md" value={rating} onChange={setRating} options={RATING_OPTIONS} />
                <TkChoiceSelect label="Status" width="md" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
              </>
            }
            moreFilters={{
              label: "More filters",
              activeCount: moreSet ? 1 : 0,
              content: (
                <>
                  <TkField type="date" width="sm" label="Reviewed from" onChange={() => setMoreSet(true)} />
                  <TkField type="date" width="sm" label="Reviewed to" onChange={() => setMoreSet(true)} />
                </>
              ),
            }}
            reset={{
              label: "Reset",
              onClick: () => {
                setShop("");
                setRating("");
                setStatus("");
                setMoreSet(false);
              },
            }}
            refresh={{ label: "Refresh", onClick: () => {} }}
          />
          <TkTableFrame variant="embedded">
            <table>
              <thead>
                <tr>
                  <th>Buyer and product</th>
                  <th className="tk-v1-table-cell-numeric">Rating</th>
                  <th className="tk-v1-table-cell-shrink">Status</th>
                  <th className="tk-v1-table-cell-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {REVIEWS.map((review) => (
                  <tr key={review.buyer}>
                    <td>
                      <strong>{review.buyer}</strong>
                      <br />
                      <TkText tone="muted" size="supporting">
                        {review.product}
                      </TkText>
                    </td>
                    <td className="tk-v1-table-cell-numeric">{review.rating}</td>
                    <td className="tk-v1-table-cell-shrink">
                      <TkBadge tone={review.status === "Handled" ? "success" : "warning"}>
                        {review.status}
                      </TkBadge>
                    </td>
                    <td className="tk-v1-table-cell-end">
                      <TkButton size="sm">Open</TkButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TkTableFrame>
          <TkPanelFooter>
            <TkPagination
              label="Review pages"
              summary={`${start}–${end} of ${TOTAL}`}
              page={page}
              pageCount={pageCount}
              onPageChange={setPage}
              previousLabel="Previous page"
              nextLabel="Next page"
              pageSize={{
                label: "Rows per page",
                value: pageSize,
                options: PAGE_SIZES,
                formatOption: (size) => `${size} per page`,
                onChange: (size) => {
                  setPageSize(size);
                  setPage(1);
                },
              }}
              jump={{ label: "Go to page", submitLabel: "Go" }}
            />
          </TkPanelFooter>
        </TkPanel>

        <TkPanel padding="none" clip>
          <TkPanelHeader
            title="Orders (slow query, cursor paging)"
            description="An explicit Search button; no total, only whether a next page exists."
          />
          <TkFilterBar
            label="Search orders"
            search={<TkField type="search" label="Order numbers" width="lg" />}
            filters={
              <>
                <TkField type="date" width="sm" label="Created from" />
                <TkField type="date" width="sm" label="Created to" />
              </>
            }
            submit={{
              label: "Search",
              loading,
              onClick: () => {
                setLoading(true);
                window.setTimeout(() => setLoading(false), 1200);
              },
            }}
          />
          <TkPanelBody>
            <TkText tone="muted" as="p" measure>
              Results appear here after a search. This note is capped at the reading measure with
              TkText measure, however wide the panel gets, so a long sentence stays easy to read
              instead of running across the whole card.
            </TkText>
          </TkPanelBody>
          <TkPanelFooter>
            <TkPagination
              label="Order pages"
              summary={`Showing 25 · page ${cursorPage}`}
              page={cursorPage}
              hasNext={cursorPage < 3}
              loading={loading}
              onPageChange={setCursorPage}
              previousLabel="Previous page"
              nextLabel="Next page"
            />
          </TkPanelFooter>
        </TkPanel>

        <TkFilterBar
          label="Analytics range"
          variant="standalone"
          filters={
            <>
              <TkChoiceSelect label="Shop" width="md" value={shop} onChange={setShop} options={SHOP_OPTIONS} />
              <TkField type="date" width="sm" label="From" />
              <TkField type="date" width="sm" label="To" />
            </>
          }
          refresh={{ label: "Refresh", onClick: () => {} }}
        />
        <TkStatGrid>
          <TkMetric label="Conversations" value="1,284" delta="+12% vs last week" note="Last 7 days" />
          <TkMetric label="Answered by the AI without a hand-off to a person" value="91.4%" note="Of all conversations" />
          <TkMetric label="Handed to a person" value="38" note="Waiting: 4" />
          <TkMetric label="Median first reply" value="42 s" />
        </TkStatGrid>

        <TkPanel padding="none">
          <TkPanelHeader
            title="Record facts"
            description="Two columns of pairs from 960px of container width; one column below."
            actions={
              <>
                <TkButton onClick={() => setDetailOpen(true)}>Open record detail</TkButton>
                <TkButton variant="primary" onClick={() => setFormOpen(true)}>
                  Open form dialog
                </TkButton>
              </>
            }
          />
          <TkPanelBody>
            <TkKeyValueList items={SHOP_FACTS} />
          </TkPanelBody>
        </TkPanel>

        <TkPanel>
          <TkFormStack>
            <div className="tk-v1-field">
              <span className="tk-v1-label">View</span>
              <TkSegmented
                label="View"
                value={view}
                onChange={setView}
                items={[
                  { id: "open", label: "To review" },
                  { id: "all", label: "All" },
                ]}
              />
            </div>
            <div className="tk-v1-form-action-row">
              <TkField
                label="Proxy address"
                width="lg"
                defaultValue="http://10.0.0.8:3128"
                hint="The action stays on the control's line even with this hint under it."
                suffix={
                  <TkIconButton size="sm" variant="ghost" label="Clear">
                    <CloseIcon />
                  </TkIconButton>
                }
              />
              <TkButton>Test</TkButton>
              <TkButton variant="ghost">Remove</TkButton>
            </div>
            <TkField label="Expires after" width="xs" type="number" defaultValue="7" suffix="days" />
            <TkChoiceSelect
              label="Rating (label hidden, still the accessible name)"
              hideLabel
              width="md"
              value={rating}
              onChange={setRating}
              options={RATING_OPTIONS}
            />
            <TkField
              label="Daily outreach limit"
              hint="A field hint keeps the reading measure even under a full-width field: the AI stops starting new conversations once this many creators have been contacted today, and picks up again tomorrow."
            />
          </TkFormStack>
        </TkPanel>
      </div>

      <TkModal
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
        title="Lumen Home Official Store"
        hideHeader
        padding="none"
        size="2xl"
      >
        <TkModalHeader
          eyebrow="Shop"
          title="Lumen Home Official Store"
          actions={<TkBadge tone="success">Authorized</TkBadge>}
        />
        <TkModalBody scroll>
          <TkKeyValueList items={SHOP_FACTS} />
        </TkModalBody>
        <TkModalFooter primary={<TkButton onClick={() => setDetailOpen(false)}>Close</TkButton>} />
      </TkModal>

      <TkModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title="Edit BD"
        hideHeader
        padding="none"
        size="md"
      >
        <TkModalHeader title="Edit BD" description="Changes apply the next time this BD signs in." />
        <TkModalBody scroll>
          <TkFormStack>
            <TkFormGroup title="Account">
              <TkField label="Name" width="md" />
              <TkField label="Email" width="lg" type="email" />
            </TkFormGroup>
            <TkField label="Daily sample approvals" width="xs" type="number" />
          </TkFormStack>
        </TkModalBody>
        <TkModalFooter
          cancel={<TkButton onClick={() => setFormOpen(false)}>Cancel</TkButton>}
          primary={
            <TkButton variant="primary" onClick={() => setFormOpen(false)}>
              Save
            </TkButton>
          }
        />
      </TkModal>
    </section>
  );
}
