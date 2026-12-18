// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTimeZone } from "../../../test/use-time-zone.js";
import { useTranslation } from "react-i18next";
import { DataPage } from "../../components/DataPage.js";
import { AffiliateAnalyticsPage, affiliateAnalyticsSection } from "./AffiliateAnalyticsPage.js";
import { TestWorkspaceTab } from "../../../test/workspace-tab.js";

/**
 * The page as the Affiliate data page shows it: in its workspace tab, under the tab row that writes
 * the page's `view` parameter. The intelligence page is not part of what these tests cover.
 */
function AnalyticsPage() {
  const { t } = useTranslation();
  return (
    <TestWorkspaceTab>
      <DataPage title="Data" defaultSection="analytics" sections={[affiliateAnalyticsSection(t as never)]}>
        {() => <AffiliateAnalyticsPage />}
      </DataPage>
    </TestWorkspaceTab>
  );
}

const mocks = vi.hoisted(() => ({
  entityStore: {} as Record<string, unknown>,
  sections: {} as Record<string, Record<string, unknown>>,
  queryCalls: [] as Array<{ operation?: string; variables?: Record<string, unknown> }>,
  dataQuery: vi.fn(),
  valuesQuery: vi.fn(),
  buildWorkbook: vi.fn(),
}));

vi.mock("./affiliate-detail-export.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./affiliate-detail-export.js")>()),
  buildAffiliateDetailWorkbook: mocks.buildWorkbook,
}));

function operationName(document: {
  definitions?: Array<{ kind?: string; name?: { value?: string } }>;
}): string | undefined {
  return document.definitions?.find((definition) => definition.kind === "OperationDefinition")?.name
    ?.value;
}

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mocks.entityStore,
}));

vi.mock("@apollo/client/react", () => ({
  // Details pages and exports go through client.query; the same fake answers both.
  useApolloClient: () => ({ query: mocks.dataQuery }),
  useQuery: (
    document: Parameters<typeof operationName>[0],
    options?: { variables?: Record<string, unknown> },
  ) => {
    const operation = operationName(document);
    mocks.queryCalls.push({ operation, variables: options?.variables });
    if (operation && operation in mocks.sections) return mocks.sections[operation];
    return {
      loading: false,
      error: undefined,
      data: {
        getEcommerceBiCatalog: [
          {
            id: "AFFILIATE_PLATFORM_PERFORMANCE_DAILY",
            label: "Platform Performance",
            dimensions: [{ id: "DATE", label: "Date", filterable: true }],
            metrics: [
              { id: "AFFILIATE_NET_GMV_USD", label: "Net GMV USD" },
              { id: "AFFILIATE_ORDERS", label: "Orders" },
            ],
            groupingSets: [{ dimensions: [] }],
          },
          {
            id: "AFFILIATE_SAMPLE_CONVERSION_DAILY",
            label: "Sample Conversion",
            dimensions: [
              { id: "DATE", label: "Date", filterable: true },
              { id: "AFFILIATE_DECIDED_BY", label: "Decision origin", filterable: true },
            ],
            metrics: [
              { id: "AFFILIATE_APPLICATIONS_CREATED", label: "Applications" },
              { id: "AFFILIATE_CURRENTLY_APPROVED", label: "Approved" },
              { id: "AFFILIATE_SHIPPED_OBSERVED_CURRENT", label: "Shipped" },
              { id: "AFFILIATE_NET_GMV_USD", label: "Net GMV USD" },
            ],
            groupingSets: [{ dimensions: [] }],
          },
        ],
      },
    };
  },
  useLazyQuery: (document: Parameters<typeof operationName>[0]) =>
    operationName(document) === "AffiliateBiData"
      ? [mocks.dataQuery, { loading: false, error: undefined, data: undefined }]
      : [mocks.valuesQuery, { loading: false, error: undefined, data: undefined }],
}));

/**
 * Chart roots record which data array they were handed, because a truncated
 * series is invisible in the DOM otherwise: the assertions that matter here are
 * about which ROWS reached the chart, not about pixels.
 */
vi.mock("recharts", () => {
  const Container = ({ children }: { children?: unknown }) => <div>{children as never}</div>;
  const Element = () => <span />;
  const Series = ({ dataKey }: { dataKey?: string }) => <span data-series={dataKey} />;
  const chart =
    (kind: string) =>
    ({ children, data }: { children?: unknown; data?: unknown[] }) => (
      <div data-chart={kind} data-rows={String(data?.length ?? 0)}>
        {children as never}
      </div>
    );
  return {
    ResponsiveContainer: Container,
    LineChart: chart("line"),
    BarChart: chart("bar"),
    ComposedChart: chart("composed"),
    AreaChart: chart("area"),
    Area: Element,
    CartesianGrid: Element,
    Cell: Element,
    Legend: Element,
    Line: Element,
    ReferenceArea: Element,
    Bar: Series,
    Tooltip: Element,
    XAxis: Element,
    YAxis: Element,
  };
});

/**
 * Keys not in this dictionary resolve to the key itself, which is exactly what
 * `affiliateCatalogLabel` relies on to fall back to the server-sent label.
 */
const COPY: Record<string, string> = {
  "ecommerce.affiliateAnalytics.title": "Affiliate Analytics",
  "ecommerce.affiliateAnalytics.overview": "Overview",
  "ecommerce.affiliateAnalytics.explore.title": "Explore",
  "ecommerce.affiliateAnalytics.details.tab": "Details",
  "ecommerce.affiliateAnalytics.details.all": "All",
  "ecommerce.affiliateAnalytics.details.reviewer": "Reviewer",
  "ecommerce.affiliateAnalytics.details.reviewerUnrecorded": "No record",
  "ecommerce.affiliateAnalytics.details.fields.AFFILIATE_SAMPLE_REVIEWER": "Reviewer column",
  "ecommerce.affiliateWorkspace.actor.kinds.AGENT": "Agent",
  "ecommerce.affiliateWorkspace.actor.kinds.SYSTEM": "System",
  "ecommerce.affiliateAnalytics.details.entity": "Record type",
  "ecommerce.affiliateAnalytics.details.title": "Affiliate details",
  "ecommerce.affiliateAnalytics.details.search": "Search details",
  "ecommerce.affiliateAnalytics.details.review": "Sample review results",
  "ecommerce.affiliateAnalytics.details.fulfillment": "Fulfillment results",
  "ecommerce.affiliateAnalytics.details.viewOrders": "View orders and videos",
  "ecommerce.affiliateAnalytics.details.ordersAndVideos": "Post-application orders and content",
  "ecommerce.affiliateAnalytics.details.applicationId": "Sample application ID",
  "ecommerce.affiliateAnalytics.details.exportAll": "Download all {{total}} rows (.xlsx)",
  "ecommerce.affiliateAnalytics.details.exportTooLarge":
    "Downloads are limited to {{max}} rows. Narrow the date range, shops or filters and download in parts.",
  "ecommerce.affiliateAnalytics.details.exportPreparing": "Preparing {{done}} / {{total}}",
  "patternParts.pagination.label": "Pages",
  "patternParts.pagination.previous": "Previous page",
  "patternParts.pagination.next": "Next page",
  "patternParts.pagination.range": "{{from}}–{{to}} of {{total}}",
  "patternParts.pagination.rangeNoTotal": "{{from}}–{{to}}",
  "patternParts.filters.label": "Filters",
  "patternParts.filters.more": "More filters",
  "patternParts.filters.refresh": "Refresh",
  "ecommerce.affiliateAnalytics.details.creatorId": "Creator Open ID",
  "ecommerce.affiliateAnalytics.details.decision": "Current decision",
  "ecommerce.affiliateAnalytics.details.decisions.IGNORED": "Ignored",
  "ecommerce.affiliateAnalytics.details.timeBasis": "Time basis",
  "ecommerce.affiliateAnalytics.details.timeBasisApplication": "Application date",
  "ecommerce.affiliateAnalytics.details.timeBasisReviewAction": "Review action time",
  "ecommerce.affiliateAnalytics.details.reviewStartTime": "Start time",
  "ecommerce.affiliateAnalytics.details.reviewEndTime": "End time (exclusive)",
  "ecommerce.affiliateAnalytics.details.deviceTimeZone": "Device time zone {{zone}}.",
  "ecommerce.affiliateAnalytics.details.reviewTimeInvalid": "End must be after start.",
  "ecommerce.affiliateAnalytics.details.reviewTimeNote": "Filtering by review action time.",
  "ecommerce.affiliateAnalytics.details.dateNote": "Date range is the application date.",
  "ecommerce.affiliateAnalytics.details.exportTimeZoneHeader": "{{label}} ({{zone}})",
  "ecommerce.affiliateAnalytics.details.fields.SAMPLE_REVIEW_ACTION_AT": "Review action time column",
  "ecommerce.affiliateAnalytics.details.fields.AFFILIATE_CREATOR_GMV_CURRENCY": "Currency",
  "ecommerce.affiliateAnalytics.details.fields.AFFILIATE_CREATOR_VIDEO_ENGAGEMENT_RATE_AT_APPLICATION":
    "Video engagement rate",
  "common.cancel": "Cancel",
  "ecommerce.affiliateAnalytics.platformTitle": "Platform performance",
  "ecommerce.affiliateAnalytics.sampleTitle": "Sample conversion",
  "ecommerce.affiliateAnalytics.run": "Run",
  "ecommerce.affiliateAnalytics.loadMore": "Load more",
  "ecommerce.affiliateAnalytics.noEntitlementTitle": "Analytics access is not enabled",
  "ecommerce.affiliateAnalytics.region": "Shop region",
  "ecommerce.affiliateAnalytics.allRegions": "All regions",
  "ecommerce.affiliateAnalytics.window": "Cohort window",
  "ecommerce.affiliateAnalytics.portfolio.caption": "Current values · unaffected by the window",
  "ecommerce.affiliateAnalytics.portfolio.campaigns": "Active campaigns",
  "ecommerce.affiliateAnalytics.portfolio.target": "Active TARGET",
  "ecommerce.affiliateAnalytics.portfolio.open": "Active OPEN",
  "ecommerce.affiliateAnalytics.sectionUnavailableTitle": "This section is unavailable",
  "ecommerce.affiliateAnalytics.reachout.title": "Reachout",
  "ecommerce.affiliateAnalytics.reachout.axis": "Cohort axis: the real invitation date",
  "ecommerce.affiliateAnalytics.reachout.cohortResponseRate": "Cohort response rate",
  "ecommerce.affiliateAnalytics.reachout.exactShare": "Exact share",
  "ecommerce.affiliateAnalytics.approval.title": "Sample approval",
  "ecommerce.affiliateAnalytics.approval.axis": "Cohort axis: the application submission date",
  "ecommerce.affiliateAnalytics.approval.overdueRate": "Overdue rate",
  "ecommerce.affiliateAnalytics.approval.ignored": "Ignored",
  "ecommerce.affiliateAnalytics.postApproval.title": "Post-approval performance",
  "ecommerce.affiliateAnalytics.postApproval.axis":
    "Two bases: the application date and the calendar day",
  "ecommerce.affiliateAnalytics.postApproval.actualUnits": "Units to date",
  "ecommerce.affiliateAnalytics.postApproval.samplesShipped": "Free samples shipped",
  "ecommerce.affiliateAnalytics.postApproval.affiliateUnits": "Affiliate units sold",
  "ecommerce.affiliateAnalytics.postApproval.unitsPerSampleShipped": "Units per sample shipped",
  "ecommerce.affiliateAnalytics.postApproval.shipmentBoundary": "Shipment data starts",
  "ecommerce.affiliateAnalytics.postApproval.twoBases":
    "Applications from {{applicationDate}}; shipment observation from {{shipmentDate}}.",
  "ecommerce.affiliateAnalytics.explore.operators.IN": "Is one of",
  "ecommerce.affiliateAnalytics.explore.directions.DESC": "Descending",
  "ecommerce.affiliateAnalytics.catalog.dimensions.DATE": "Date",
  "ecommerce.affiliateAnalytics.catalog.dimensions.AFFILIATE_DECIDED_BY": "Decision origin",
  "ecommerce.affiliateAnalytics.groupPresets.DECISION_ORIGIN": "Decision origin",
  "ecommerce.affiliateAnalytics.decisionOrigin.AI": "AI",
  "ecommerce.affiliateAnalytics.decisionOrigin.NOT_AI": "Non-AI",
  "ecommerce.affiliateAnalytics.catalog.metrics.AFFILIATE_APPLICATIONS_CREATED": "Applications",
  "ecommerce.affiliateAnalytics.coverage.boundary":
    "Series start on {{date}} · {{shops}} shops with data",
  "ecommerce.affiliateAnalytics.coverage.partialDays": "{{count}} earlier partial days",
  "ecommerce.affiliateAnalytics.coverage.restrictToCovered": "Narrow to the fully-covered range",
  "ecommerce.affiliateAnalytics.coverage.showFullRange": "Show the full range",
  "ecommerce.affiliateAnalytics.coverage.boundaryMark": "Full coverage",
  "ecommerce.affiliateAnalytics.postApproval.pinnedWindow":
    "Always measured over {{count}} days, whatever the window control says.",
  "ecommerce.affiliateAnalytics.reachout.cohortTooSmall":
    "Only {{count}} invitations are mature; at least {{minimum}} are needed.",
  "ecommerce.affiliateAnalytics.reachout.cohortTooSmallNote":
    "Not enough mature invitations to plot a curve.",
  "ecommerce.affiliateAnalytics.reachout.horizonCohortRange":
    "Cohort invited between {{from}} and {{to}}.",
  "ecommerce.affiliateAnalytics.coverage.excludeLimiting":
    "Exclude the {{count}} latest-starting shops",
  "ecommerce.affiliateAnalytics.coverage.limitingShops": "Latest to start: {{shops}}",
  "ecommerce.affiliateAnalytics.coverage.noneTitle": "No selected shop has data for this section",
  "ecommerce.affiliateAnalytics.coverage.metricBasis":
    "Computed over {{shops}} of {{selected}} shops · fully covered from {{date}}",
  "ecommerce.affiliateAnalytics.coverage.bandCaption": "Data coverage over {{count}} shops",
};

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "en-US" },
    t: (key: string, values?: Record<string, unknown>) => {
      const copy = COPY[key];
      if (copy)
        return copy.replace(/\{\{(\w+)\}\}/g, (_match, name: string) =>
          String(values?.[name] ?? ""),
        );
      if (key === "ecommerce.affiliateAnalytics.windowDays") return `Last ${values?.count}d`;
      if (key === "ecommerce.affiliateAnalytics.selectedShops")
        return `${values?.count ?? 0} shops selected`;
      return key;
    },
  }),
}));

function sectionResult(field: string, value: unknown) {
  return {
    loading: false,
    error: undefined,
    networkStatus: 7,
    refetch: vi.fn(),
    data: { [field]: value },
  };
}

/**
 * A boundary with real spread: `shop-1` starts on 2026-06-01 and `shop-2` only
 * on 2026-08-19, so every day between them was measured over one shop rather
 * than two. `shop-3` has no data at all and must not become the boundary.
 */
function coverageFixture(days: string[]) {
  return {
    fullCoverageFrom: "2026-08-19",
    shopsSelected: 3,
    limitingShops: [{ shopId: "shop-2", shopName: "Berlin Shop", coverageFrom: "2026-08-19" }],
    shops: [
      { shopId: "shop-1", shopName: "North Shop", coverageFrom: "2026-06-01" },
      { shopId: "shop-2", shopName: "Berlin Shop", coverageFrom: "2026-08-19" },
      { shopId: "shop-3", shopName: "Quiet Shop", coverageFrom: null },
    ],
    daily: days.map((ds) => ({ ds, shopsWithData: ds >= "2026-08-19" ? 2 : 1 })),
  };
}

function reachoutFixture() {
  return {
    invitations: 1_178_913,
    responded: 1_353,
    cohortResponseRate: 0.001148,
    immatureShare: 0.24,
    responsesExact: 92,
    responsesProxy: 8,
    horizons: [
      {
        horizon: "3h",
        matureInvitations: 620_000,
        responsesWithinHorizon: 210,
        responseRate: 0.00034,
      },
      {
        horizon: "72h",
        matureInvitations: 540_000,
        responsesWithinHorizon: 749,
        responseRate: 0.00139,
      },
      {
        horizon: "7d",
        matureInvitations: 480_000,
        responsesWithinHorizon: 627,
        responseRate: 0.00131,
      },
    ],
    daily: [
      { inviteDs: "2026-06-01", invitations: 800, responded: 9, mature: true },
      { inviteDs: "2026-08-20", invitations: 640, responded: 1, mature: false },
    ],
    coverage: coverageFixture(["2026-06-01", "2026-08-20"]),
  };
}

function approvalFixture() {
  const byDecisionOrigin = [
    {
      decidedBy: "AI",
      applications: 120,
      approved: 100,
      merchantRejected: 10,
      overdueByUs: 2,
      ignored: 3,
      inFlight: 5,
      approvalRate: 100 / 120,
      merchantRejectRate: 10 / 120,
      overdueRate: 2 / 120,
    },
    {
      decidedBy: "NOT_AI",
      applications: 300,
      approved: 200,
      merchantRejected: 50,
      overdueByUs: 18,
      ignored: 12,
      inFlight: 20,
      approvalRate: 2 / 3,
      merchantRejectRate: 1 / 6,
      overdueRate: 0.06,
    },
  ];
  return {
    applications: 420,
    approved: 300,
    merchantRejected: 60,
    overdueByUs: 20,
    ignored: 15,
    inFlight: 25,
    approvalRate: 0.714,
    merchantRejectRate: 0.143,
    overdueRate: 0.048,
    daily: [
      {
        cohortDs: "2026-08-01",
        applications: 40,
        approved: 30,
        merchantRejected: 5,
        overdueByUs: 2,
        ignored: 1,
        inFlight: 2,
      },
    ],
    byAge: [
      {
        ageBucket: "0–1d",
        applications: 40,
        approved: 20,
        merchantRejected: 4,
        overdueByUs: 1,
        ignored: 5,
        inFlight: 10,
      },
    ],
    byDecisionOrigin,
    dailyByDecisionOrigin: byDecisionOrigin.map((row) => ({ ...row, cohortDs: "2026-08-01" })),
    byAgeAndDecisionOrigin: byDecisionOrigin.map((row) => ({ ...row, ageBucket: "0–1d" })),
    coverage: coverageFixture(["2026-08-01"]),
  };
}

function postApprovalFixture() {
  return {
    approvedApplications: 300,
    applicationsWithOrder: 96,
    orderRate: 0.32,
    actualUnits: 812,
    unitsPerApprovedActual: 2.71,
    samplesShipped: 1_940,
    affiliateUnits: 14_585,
    unitsPerSampleShipped: 7.52,
    // Shipment observation starts later than application coverage, and the day
    // before it legitimately carries real units with no samples.
    daily: [
      { ds: "2026-06-01", samplesShipped: 0, affiliateUnits: 5_177 },
      { ds: "2026-08-18", samplesShipped: 1_940, affiliateUnits: 9_408 },
    ],
    byDecisionOrigin: [
      {
        decidedBy: "AI",
        approvedApplications: 100,
        applicationsWithOrder: 40,
        orderRate: 0.4,
        actualUnits: 300,
        unitsPerApprovedActual: 3,
      },
      {
        decidedBy: "NOT_AI",
        approvedApplications: 200,
        applicationsWithOrder: 56,
        orderRate: 0.28,
        actualUnits: 512,
        unitsPerApprovedActual: 2.56,
      },
    ],
    sampleActivityDailyByDecisionOrigin: [
      { ds: "2026-08-18", decidedBy: "AI", contents: 8, orders: 4, units: 30 },
      { ds: "2026-08-18", decidedBy: "NOT_AI", contents: 10, orders: 5, units: 40 },
    ],
    sampleShipmentDailyByDecisionOrigin: [
      { ds: "2026-08-18", decidedBy: "AI", samplesShipped: 20 },
      { ds: "2026-08-18", decidedBy: "NOT_AI", samplesShipped: 30 },
    ],
    coverage: coverageFixture(["2026-06-01", "2026-08-18"]),
    shipmentCoverage: coverageFixture(["2026-06-01", "2026-08-18"]),
  };
}

beforeEach(() => {
  mocks.entityStore = {
    currentUser: { id: "user-1", isOwner: true, permissionScopes: [] },
    shops: [{ id: "shop-1", shopName: "North Shop", alias: "North", region: "US" }],
    billingOverview: { shops: [{ shopId: "shop-1", analytics: { allowed: true } }] },
  };
  mocks.sections = {
    AffiliateOverviewReachout: sectionResult("getAffiliateOverviewReachout", reachoutFixture()),
    AffiliateOverviewApproval: sectionResult("getAffiliateOverviewApproval", approvalFixture()),
    AffiliateOverviewPostApproval: sectionResult(
      "getAffiliateOverviewPostApproval",
      postApprovalFixture(),
    ),
    AffiliateOverviewPortfolio: sectionResult("getAffiliateAnalyticsOverviewCore", {
      portfolio: {
        activeCampaigns: 7,
        activeTargetCollaborations: 11,
        activeOpenCollaborations: 3,
      },
    }),
  };
  mocks.queryCalls = [];
  mocks.dataQuery.mockReset();
  mocks.valuesQuery.mockReset();
  mocks.buildWorkbook.mockReset();
  mocks.buildWorkbook.mockReturnValue({
    xlsx: { writeBuffer: () => Promise.resolve(new ArrayBuffer(8)) },
  });
  mocks.dataQuery.mockResolvedValue({
    data: {
      getEcommerceBiData: {
        datasetId: "AFFILIATE_PLATFORM_PERFORMANCE_DAILY",
        granularity: "DAILY",
        totalCount: 1,
        rows: [{ DATE: "2026-08-23", AFFILIATE_NET_GMV_USD: 125, AFFILIATE_ORDERS: 5 }],
        columns: [
          { key: "DATE", label: "Date", dimension: "DATE", metric: null },
          {
            key: "AFFILIATE_NET_GMV_USD",
            label: "Net GMV USD",
            dimension: null,
            metric: "AFFILIATE_NET_GMV_USD",
          },
          { key: "AFFILIATE_ORDERS", label: "Orders", dimension: null, metric: "AFFILIATE_ORDERS" },
        ],
        pageInfo: { hasMore: false },
        freshness: { asOf: "2026-08-23T12:00:00Z", stale: false, warnings: [] },
      },
    },
  });
});

afterEach(cleanup);

function overviewInputs(): Array<{ shopIds?: string[]; windowDays?: number }> {
  return mocks.queryCalls
    .filter((call) => call.operation === "AffiliateOverviewReachout")
    .map((call) => call.variables?.input as { shopIds?: string[]; windowDays?: number });
}

function postApprovalInputs(): Array<{ shopIds?: string[]; windowDays?: number }> {
  return mocks.queryCalls
    .filter((call) => call.operation === "AffiliateOverviewPostApproval")
    .map((call) => call.variables?.input as { shopIds?: string[]; windowDays?: number });
}

function portfolioInputs(): Array<Record<string, unknown>> {
  return mocks.queryCalls
    .filter((call) => call.operation === "AffiliateOverviewPortfolio")
    .map((call) => call.variables?.input as Record<string, unknown>);
}

describe("AffiliateAnalyticsPage Overview", () => {
  it("keeps the shop picker open while selecting and closes it on an outside press", () => {
    mocks.entityStore = {
      ...mocks.entityStore,
      shops: [
        { id: "shop-1", shopName: "North Shop", alias: "North", region: "US" },
        { id: "shop-2", shopName: "Berlin Shop", alias: "Berlin", region: "DE" },
      ],
      billingOverview: {
        shops: [
          { shopId: "shop-1", analytics: { allowed: true } },
          { shopId: "shop-2", analytics: { allowed: true } },
        ],
      },
    };
    render(<AnalyticsPage />);
    const picker = screen.getByRole("button", { name: "2 shops selected" });

    fireEvent.click(picker);
    expect(picker.getAttribute("aria-expanded")).toBe("true");
    const berlin = screen.getByRole("checkbox", { name: /Berlin/ });
    fireEvent.pointerDown(berlin);
    fireEvent.click(berlin);
    expect(picker.getAttribute("aria-expanded")).toBe("true");
    expect(overviewInputs().at(-1)?.shopIds).toEqual(["shop-1"]);

    fireEvent.pointerDown(document.body);
    expect(picker.getAttribute("aria-expanded")).toBe("false");
  });

  it("renders the three cohort sections, each declaring its own time axis", () => {
    render(<AnalyticsPage />);

    expect(screen.getByRole("heading", { level: 2, name: "Reachout" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Sample approval" })).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 2, name: "Post-approval performance" }),
    ).toBeTruthy();
    expect(screen.getByText("Cohort axis: the real invitation date")).toBeTruthy();
    expect(screen.getByText("Cohort axis: the application submission date")).toBeTruthy();
    expect(screen.getByText("Two bases: the application date and the calendar day")).toBeTruthy();
  });

  it("opens on the 30 day window and re-queries when another window is chosen", () => {
    render(<AnalyticsPage />);

    expect(overviewInputs().at(0)).toEqual({ shopIds: ["shop-1"], windowDays: 30 });

    fireEvent.click(screen.getByRole("radio", { name: "Last 90d" }));

    expect(overviewInputs().some((input) => input.windowDays === 90)).toBe(true);
  });

  it("pins the post-approval window at 90 days whatever the control says", () => {
    render(<AnalyticsPage />);

    // The page opens on 30 days, but this section's cohorts need ~90 days to
    // produce anything, so a 30-day request would return a structurally empty
    // chart for a seller who is selling.
    expect(overviewInputs().at(0)?.windowDays).toBe(30);
    expect(postApprovalInputs().every((input) => input.windowDays === 90)).toBe(true);

    fireEvent.click(screen.getByRole("radio", { name: "Last 60d" }));

    expect(overviewInputs().some((input) => input.windowDays === 60)).toBe(true);
    expect(postApprovalInputs().every((input) => input.windowDays === 90)).toBe(true);
    // The shop scope still follows the page, only the window is pinned.
    expect(postApprovalInputs().every((input) => input.shopIds?.includes("shop-1"))).toBe(true);
  });

  it("says on the section that its window is pinned rather than inherited", () => {
    const { container } = render(<AnalyticsPage />);
    const postApproval = container.querySelector(
      '[data-tutorial-id="affiliate-analytics-post-approval"]',
    ) as HTMLElement;

    expect(
      within(postApproval).getByText("Always measured over 90 days", { exact: false }),
    ).toBeTruthy();
  });

  it("labels the portfolio counts as current values that the window does not move", () => {
    render(<AnalyticsPage />);

    expect(screen.getByText("Current values · unaffected by the window")).toBeTruthy();
    for (const [label, value] of [
      ["Active campaigns", "7"],
      ["Active TARGET", "11"],
      ["Active OPEN", "3"],
    ]) {
      expect(screen.getByText(label).parentElement?.textContent).toContain(value);
    }
  });

  it("never varies the portfolio query with the cohort window", () => {
    render(<AnalyticsPage />);
    const before = portfolioInputs().at(0);

    fireEvent.click(screen.getByRole("radio", { name: "Last 60d" }));

    expect(before).toBeDefined();
    for (const input of portfolioInputs()) expect(input).toEqual(before);
    expect(Object.keys(before!)).not.toContain("windowDays");
  });

  it("drops the comparison selector and the free date range from the Overview controls", () => {
    const { container } = render(<AnalyticsPage />);

    expect(container.querySelector('.affiliate-overview input[type="date"]')).toBeNull();
    expect(screen.queryByText("ecommerce.affiliateAnalytics.comparison")).toBeNull();
  });

  it("uses no native select in the Overview controls", () => {
    const { container } = render(<AnalyticsPage />);

    expect(container.querySelectorAll(".affiliate-overview select")).toHaveLength(0);
  });

  it("renders a sub-percent cohort response rate with real precision", () => {
    render(<AnalyticsPage />);

    const metric = screen.getByText("Cohort response rate").parentElement;
    expect(metric?.textContent).toContain("0.115%");
  });

  it("keeps the other sections readable when one section comes back absent", () => {
    mocks.sections = {
      ...mocks.sections,
      AffiliateOverviewPostApproval: sectionResult("getAffiliateOverviewPostApproval", null),
    };
    render(<AnalyticsPage />);

    expect(screen.getByText("This section is unavailable")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Reachout" })).toBeTruthy();
    expect(screen.queryByText("Units to date")).toBeNull();
  });

  it("shows the entitlement state without leaking an analytics query", () => {
    mocks.entityStore = {
      ...mocks.entityStore,
      billingOverview: { shops: [{ shopId: "shop-1", analytics: { allowed: false } }] },
    };
    render(<AnalyticsPage />);

    expect(screen.getByText("Analytics access is not enabled")).toBeTruthy();
    expect(mocks.queryCalls.some((call) => call.operation?.startsWith("AffiliateOverview"))).toBe(
      false,
    );
  });

  it("narrows the queried shop scope to the chosen region", async () => {
    mocks.entityStore = {
      ...mocks.entityStore,
      shops: [
        { id: "shop-1", shopName: "North Shop", alias: "North", region: "US" },
        { id: "shop-2", shopName: "Berlin Shop", alias: "Berlin", region: "DE" },
      ],
      billingOverview: {
        shops: [
          { shopId: "shop-1", analytics: { allowed: true } },
          { shopId: "shop-2", analytics: { allowed: true } },
        ],
      },
    };
    render(<AnalyticsPage />);

    fireEvent.click(screen.getByRole("button", { name: "Shop region" }));
    fireEvent.click(await screen.findByRole("option", { name: "DE" }));

    await waitFor(() =>
      expect(
        overviewInputs().some(
          (input) => input.shopIds?.length === 1 && input.shopIds[0] === "shop-2",
        ),
      ).toBe(true),
    );
    expect(screen.getByText("1 shops selected")).toBeTruthy();
  });
});

describe("AffiliateAnalyticsPage Overview data coverage", () => {
  function section(container: HTMLElement, id: string): HTMLElement {
    return container.querySelector(`[data-tutorial-id="affiliate-analytics-${id}"]`) as HTMLElement;
  }

  function chartRows(scope: HTMLElement, kind: string): number[] {
    return [...scope.querySelectorAll(`[data-chart="${kind}"]`)].map((node) =>
      Number(node.getAttribute("data-rows")),
    );
  }

  it("states the boundary and names the shops that set it", () => {
    const { container } = render(<AnalyticsPage />);
    const reachout = section(container, "reachout");

    expect(within(reachout).getByText("Series start on Aug 19 · 2 shops with data")).toBeTruthy();
    expect(within(reachout).getByText("Latest to start: Berlin Shop")).toBeTruthy();
  });

  it("plots the whole span by default rather than truncating at the boundary", () => {
    const { container } = render(<AnalyticsPage />);
    const reachout = section(container, "reachout");

    // The daily fixture holds 2026-06-01 and 2026-08-20, and the boundary is
    // 2026-08-19. Both days are drawn: the earlier one is marked as partial,
    // not deleted.
    expect(chartRows(reachout, "composed")).toEqual([2]);
    expect(chartRows(reachout, "area")).toEqual([2]);
  });

  it("narrows to the fully-covered range only when the reader asks for it", () => {
    const { container } = render(<AnalyticsPage />);
    const reachout = section(container, "reachout");

    fireEvent.click(
      within(reachout).getByRole("button", { name: "Narrow to the fully-covered range" }),
    );

    expect(chartRows(reachout, "composed")).toEqual([1]);
    expect(within(reachout).getByRole("button", { name: "Show the full range" })).toBeTruthy();
  });

  it("keeps the other two sections whole on their own boundaries too", () => {
    const { container } = render(<AnalyticsPage />);

    // The approval cohort day 2026-08-01 precedes the boundary. It used to be
    // truncated away, leaving an empty daily chart beside a populated age
    // chart; now both keep their rows.
    expect(chartRows(section(container, "approval"), "bar")).toEqual([1, 1, 1, 1]);
    // Post-approval is one composed chart: the 2026-06-01 day sits before the
    // shipment boundary and carries real units with no samples. It is drawn.
    expect(chartRows(section(container, "post-approval"), "composed")).toEqual([1, 2]);
  });

  it("shows AI and non-AI without relabeling non-AI as human", () => {
    const { container } = render(<AnalyticsPage />);
    const approval = section(container, "approval");
    expect(within(approval).getAllByText("AI").length).toBeGreaterThan(0);
    expect(within(approval).getAllByText("Non-AI").length).toBeGreaterThan(0);
    expect(approval.textContent).not.toContain("Human");
  });

  it("renders ignored as its own chart series and decision-origin column", () => {
    const { container } = render(<AnalyticsPage />);
    const approval = section(container, "approval");
    expect(approval.querySelector('[data-series="ignored"]')).toBeTruthy();
    expect(within(approval).getAllByText("Ignored").length).toBeGreaterThan(0);
  });

  it("discloses the shop basis next to the rate it was computed over", () => {
    const { container } = render(<AnalyticsPage />);

    expect(
      within(section(container, "reachout")).getByText(
        /Computed over 2 of 3 shops · fully covered from Aug 19/,
      ),
    ).toBeTruthy();
  });

  it("narrows the page shop scope when the limiting shops are excluded", async () => {
    mocks.entityStore = {
      ...mocks.entityStore,
      shops: [
        { id: "shop-1", shopName: "North Shop", alias: "North", region: "US" },
        { id: "shop-2", shopName: "Berlin Shop", alias: "Berlin", region: "DE" },
        { id: "shop-3", shopName: "Quiet Shop", alias: "Quiet", region: "US" },
      ],
      billingOverview: {
        shops: [
          { shopId: "shop-1", analytics: { allowed: true } },
          { shopId: "shop-2", analytics: { allowed: true } },
          { shopId: "shop-3", analytics: { allowed: true } },
        ],
      },
    };
    const { container } = render(<AnalyticsPage />);
    expect(overviewInputs().at(0)?.shopIds).toEqual(["shop-1", "shop-2", "shop-3"]);

    fireEvent.click(
      within(section(container, "reachout")).getByRole("button", {
        name: "Exclude the 1 latest-starting shops",
      }),
    );

    await waitFor(() => expect(overviewInputs().at(-1)?.shopIds).toEqual(["shop-1", "shop-3"]));
  });

  it("says so plainly when no selected shop has data, instead of drawing an empty window", () => {
    mocks.sections = {
      ...mocks.sections,
      AffiliateOverviewReachout: sectionResult("getAffiliateOverviewReachout", {
        ...reachoutFixture(),
        coverage: {
          fullCoverageFrom: null,
          shopsSelected: 3,
          limitingShops: [],
          shops: [{ shopId: "shop-1", shopName: "North Shop", coverageFrom: null }],
          daily: [],
        },
      }),
    };
    const { container } = render(<AnalyticsPage />);
    const reachout = section(container, "reachout");

    expect(within(reachout).getByText("No selected shop has data for this section")).toBeTruthy();
    // Nothing is covered, so nothing is truncated: the reader still sees the
    // rows that exist rather than a blank chart.
    expect(chartRows(reachout, "composed")).toEqual([2]);
    expect(chartRows(reachout, "area")).toEqual([]);
  });
});

const CREATOR_MONEY_BLOCK = [
  "AFFILIATE_CREATOR_FOLLOWERS_AT_APPLICATION",
  "AFFILIATE_CREATOR_UNITS_SOLD_AT_APPLICATION",
  "AFFILIATE_CREATOR_GMV_AT_APPLICATION",
  "AFFILIATE_CREATOR_VIDEO_GMV_AT_APPLICATION",
  "AFFILIATE_CREATOR_LIVE_GMV_AT_APPLICATION",
  "AFFILIATE_CREATOR_GMV_PER_BUYER_AT_APPLICATION",
  "AFFILIATE_CREATOR_GPM_AT_APPLICATION",
  "AFFILIATE_CREATOR_VIDEO_GPM_AT_APPLICATION",
  "AFFILIATE_CREATOR_LIVE_GPM_AT_APPLICATION",
];
const CREATOR_ACTIVITY_BLOCK = [
  "AFFILIATE_CREATOR_PROMOTED_PRODUCTS_AT_APPLICATION",
  "AFFILIATE_CREATOR_BRAND_COLLABORATIONS_AT_APPLICATION",
  "AFFILIATE_CREATOR_VIDEOS_AT_APPLICATION",
  "AFFILIATE_CREATOR_LIVES_AT_APPLICATION",
  "AFFILIATE_CREATOR_AVG_VIDEO_VIEWS_AT_APPLICATION",
  "AFFILIATE_CREATOR_AVG_VIDEO_LIKES_AT_APPLICATION",
  "AFFILIATE_CREATOR_AVG_VIDEO_COMMENTS_AT_APPLICATION",
  "AFFILIATE_CREATOR_AVG_VIDEO_SHARES_AT_APPLICATION",
  "AFFILIATE_CREATOR_AVG_LIVE_VIEWS_AT_APPLICATION",
  "AFFILIATE_CREATOR_AVG_LIVE_LIKES_AT_APPLICATION",
  "AFFILIATE_CREATOR_AVG_LIVE_COMMENTS_AT_APPLICATION",
  "AFFILIATE_CREATOR_AVG_LIVE_SHARES_AT_APPLICATION",
  "AFFILIATE_CREATOR_VIDEO_ENGAGEMENT_RATE_AT_APPLICATION",
  "AFFILIATE_CREATOR_POST_RATE_AT_APPLICATION",
  "AFFILIATE_CREATOR_COMMISSION_RATE_AT_APPLICATION",
];
/** All 24 application-time creator metrics, in the order both tables request them. */
const CREATOR_METRICS = [...CREATOR_MONEY_BLOCK, ...CREATOR_ACTIVITY_BLOCK];
const CREATOR_COLUMNS = [
  ...CREATOR_MONEY_BLOCK,
  "AFFILIATE_CREATOR_GMV_CURRENCY",
  ...CREATOR_ACTIVITY_BLOCK,
];

describe("AffiliateAnalyticsPage business developer access", () => {
  it("shows a business developer only the Details tab and opens on it", () => {
    mocks.entityStore = {
      ...mocks.entityStore,
      currentUser: {
        id: "bd-1",
        isOwner: false,
        permissionScopes: ["AFFILIATE_BUSINESS_DEVELOPER"],
      },
    };
    render(<AnalyticsPage />);

    // One view left: no tab row at all.
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.getByRole("button", { name: "Search details" })).toBeTruthy();
    // Overview and Explore read the BI catalog and overview queries, which the backend refuses
    // for a business developer; neither is mounted, so neither is issued.
    const issued = mocks.queryCalls.map((call) => call.operation);
    for (const operation of [
      "AffiliateBiCatalog",
      "AffiliateOverviewPortfolio",
      "AffiliateOverviewReachout",
      "AffiliateOverviewApproval",
      "AffiliateOverviewPostApproval",
    ]) {
      expect(issued).not.toContain(operation);
    }
    expect(mocks.valuesQuery).not.toHaveBeenCalled();
  });

  it("keeps every tab for a member holding full Affiliate", () => {
    mocks.entityStore = {
      ...mocks.entityStore,
      currentUser: {
        id: "supervisor-1",
        isOwner: false,
        permissionScopes: ["AFFILIATE", "AFFILIATE_BUSINESS_DEVELOPER"],
      },
    };
    render(<AnalyticsPage />);

    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Overview",
      "Explore",
      "Details",
    ]);
  });

  it("keeps Overview, Explore and Details for a region admin (ADR-113, amendment 1)", () => {
    mocks.entityStore = {
      ...mocks.entityStore,
      currentUser: {
        id: "admin-1",
        isOwner: false,
        permissionScopes: ["AFFILIATE_REGION_ADMIN"],
      },
    };
    render(<AnalyticsPage />);

    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Overview",
      "Explore",
      "Details",
    ]);
  });

  it("gives a team lead no tab of Data", () => {
    mocks.entityStore = {
      ...mocks.entityStore,
      currentUser: {
        id: "lead-1",
        isOwner: false,
        permissionScopes: ["AFFILIATE_TEAM_LEAD"],
      },
    };
    render(<AnalyticsPage />);

    expect(screen.queryAllByRole("tab")).toEqual([]);
  });
});

describe("AffiliateAnalyticsPage Details", () => {
  useTimeZone("Asia/Shanghai");

  type Input = {
    datasetId: string;
    limit: number;
    offset: number;
    filters: unknown[];
    dimensions: string[];
    metrics: string[];
  };
  type QueryOptions = { variables: { input: Input }; fetchPolicy?: string };
  const call = (index: number) => mocks.dataQuery.mock.calls[index][0] as QueryOptions;
  const detailRows = (offset: number, count: number) =>
    Array.from({ length: count }, (_, index) => ({
      DATE: "2026-09-24",
      SHOP_ID: "shop-1",
      SHOP_NAME: "North Shop",
      SAMPLE_APPLICATION_ID: `sample-${offset + index}`,
      CREATOR_USERNAME: `creator-${offset + index}`,
    }));
  /** A 120-row review result, served in whatever window the caller asks for. */
  const serveReview = (total = 120) =>
    mocks.dataQuery.mockImplementation(({ variables }: QueryOptions) => {
      const { limit, offset } = variables.input;
      const count = Math.max(0, Math.min(limit, total - offset));
      return Promise.resolve({
        data: {
          getEcommerceBiData: {
            datasetId: variables.input.datasetId,
            granularity: "DAILY",
            rows: detailRows(offset, count),
            pageInfo: { hasMore: offset + count < total, totalRows: total },
          },
        },
      });
    });
  const openDetails = () => {
    render(<AnalyticsPage />);
    fireEvent.click(screen.getByRole("tab", { name: "Details" }));
  };

  it("waits for Search, then requests application-grain rows and the renamed creator fields", async () => {
    openDetails();
    expect(mocks.dataQuery).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Search details" }));
    await waitFor(() => expect(mocks.dataQuery).toHaveBeenCalledTimes(1));
    const input = call(0).variables.input;
    expect(input.datasetId).toBe("AFFILIATE_SAMPLE_REVIEW_DETAIL");
    expect(input).toMatchObject({ shopIds: ["shop-1"], limit: 50, offset: 0 });
    // The default basis is the application date: whole-day bounds, no instants.
    expect(input).toHaveProperty("startDateGe");
    expect(input).toHaveProperty("endDateLt");
    expect(input).not.toHaveProperty("reviewActionAtGe");
    expect(input).not.toHaveProperty("reviewActionAtLt");
    expect(input.dimensions).toContain("SAMPLE_REVIEW_ACTION_AT");
    expect(input.dimensions).toContain("SAMPLE_APPLICATION_ID");
    expect(input.dimensions).toContain("SHOP_ALIAS");
    expect(input.dimensions).toContain("AFFILIATE_CREATOR_GMV_CURRENCY");
    expect(input.metrics).toEqual(CREATOR_METRICS);
    expect(screen.getByText("Affiliate details")).not.toBeNull();
  });

  it("offers the reviewers, filters by the chosen key and shows who reviewed each row", async () => {
    mocks.sections.AffiliateSampleReviewerOptions = sectionResult("affiliateSampleReviewerOptions", [
      {
        key: "HUMAN:user-1",
        actor: { kind: "BUSINESS_DEVELOPER", displayName: "孙浩鹏", businessDeveloperId: "bd-1" },
      },
      { key: "AGENT", actor: { kind: "AGENT", displayName: null, businessDeveloperId: null } },
      { key: "SYSTEM", actor: { kind: "SYSTEM", displayName: null, businessDeveloperId: null } },
    ]);
    mocks.dataQuery.mockResolvedValue({
      data: {
        getEcommerceBiData: {
          datasetId: "AFFILIATE_SAMPLE_REVIEW_DETAIL",
          granularity: "DAILY",
          rows: [
            {
              ...detailRows(0, 1)[0],
              AFFILIATE_SAMPLE_REVIEWER: {
                key: "HUMAN:user-1",
                kind: "BUSINESS_DEVELOPER",
                displayName: "孙浩鹏",
                businessDeveloperId: "bd-1",
              },
            },
            { ...detailRows(1, 1)[0], AFFILIATE_SAMPLE_REVIEWER: null },
          ],
          pageInfo: { hasMore: false, totalRows: 2 },
        },
      },
    });
    openDetails();

    fireEvent.click(screen.getByRole("button", { name: /More filters/ }));

    fireEvent.click(screen.getByRole("button", { name: "Reviewer" }));
    const popup = document.querySelector(".custom-select-dropdown")!;
    expect(
      Array.from(popup.querySelectorAll(".custom-select-option")).map((node) =>
        node.textContent?.trim(),
      ),
    ).toEqual(["All", "No record", "孙浩鹏", "Agent", "System"]);
    fireEvent.click(within(popup as HTMLElement).getByText("孙浩鹏"));

    fireEvent.click(screen.getByRole("button", { name: "Search details" }));
    await screen.findByText("creator-0");
    const input = call(0).variables.input;
    expect(input.dimensions).toContain("AFFILIATE_SAMPLE_REVIEWER");
    expect(input.filters).toEqual([
      { dimension: "AFFILIATE_SAMPLE_REVIEWER", operator: "IN", values: ["HUMAN:user-1"] },
    ]);

    const headers = screen.getAllByRole("columnheader").map((th) => th.textContent);
    const column = headers.indexOf("Reviewer column");
    expect(column).toBeGreaterThanOrEqual(0);
    const bodyRows = screen.getAllByRole("row").slice(1);
    expect(within(bodyRows[0]!).getAllByRole("cell")[column]!.textContent).toBe("孙浩鹏");
    expect(within(bodyRows[1]!).getAllByRole("cell")[column]!.textContent).toBe("—");
    delete mocks.sections.AffiliateSampleReviewerOptions;
  });

  it("requests every creator metric for fulfillment after its own metrics", async () => {
    openDetails();
    fireEvent.click(screen.getByRole("button", { name: "Record type" }));
    fireEvent.click(screen.getByRole("option", { name: "Fulfillment results" }));
    fireEvent.click(screen.getByRole("button", { name: "Search details" }));
    await waitFor(() => expect(mocks.dataQuery).toHaveBeenCalledTimes(1));
    const input = call(0).variables.input;
    expect(input.datasetId).toBe("AFFILIATE_SAMPLE_FULFILLMENT_DETAIL");
    expect(input.dimensions).toContain("AFFILIATE_CREATOR_GMV_CURRENCY");
    expect(input.metrics).toEqual([
      "AFFILIATE_CONTENTS_CREATED",
      "AFFILIATE_ORDERS",
      "AFFILIATE_UNITS",
      ...CREATOR_METRICS,
    ]);
  });

  it("shows the creator block in order with counts, money and percentages formatted", async () => {
    mocks.dataQuery.mockResolvedValue({
      data: {
        getEcommerceBiData: {
          datasetId: "AFFILIATE_SAMPLE_REVIEW_DETAIL",
          granularity: "DAILY",
          rows: [{
            ...detailRows(0, 1)[0],
            AFFILIATE_CREATOR_FOLLOWERS_AT_APPLICATION: 123456,
            AFFILIATE_CREATOR_GMV_AT_APPLICATION: "1234.567",
            AFFILIATE_CREATOR_GMV_CURRENCY: "EUR",
            AFFILIATE_CREATOR_LIVE_GMV_AT_APPLICATION: null,
            AFFILIATE_CREATOR_VIDEO_ENGAGEMENT_RATE_AT_APPLICATION: 1.23,
            AFFILIATE_CREATOR_POST_RATE_AT_APPLICATION: "0.0812",
            AFFILIATE_CREATOR_COMMISSION_RATE_AT_APPLICATION: null,
          }],
          pageInfo: { hasMore: false, totalRows: 1 },
        },
      },
    });
    openDetails();
    fireEvent.click(screen.getByRole("button", { name: "Search details" }));
    await screen.findByText("creator-0");

    // Labels missing from COPY resolve to their key, which pins the column order.
    const fieldKey = (text: string) =>
      Object.entries(COPY).find(([, copy]) => copy === text)?.[0].split(".").pop() ??
      text.split(".").pop();
    const headers = screen.getAllByRole("columnheader").map((th) => fieldKey(th.textContent ?? ""));
    expect(headers.slice(-CREATOR_COLUMNS.length)).toEqual(CREATOR_COLUMNS);
    expect(headers.slice(0, -CREATOR_COLUMNS.length)).not.toContain("AFFILIATE_CREATOR_GMV_CURRENCY");

    const cells = screen.getAllByRole("cell");
    const cellOf = (key: string) => cells[headers.indexOf(key)];
    expect(cellOf("AFFILIATE_CREATOR_FOLLOWERS_AT_APPLICATION").textContent).toBe("123,456");
    expect(cellOf("AFFILIATE_CREATOR_GMV_AT_APPLICATION").textContent).toBe("1,234.57");
    expect(cellOf("AFFILIATE_CREATOR_GMV_CURRENCY").textContent).toBe("EUR");
    expect(cellOf("AFFILIATE_CREATOR_LIVE_GMV_AT_APPLICATION").textContent).toBe("—");
    expect(cellOf("AFFILIATE_CREATOR_VIDEO_ENGAGEMENT_RATE_AT_APPLICATION").textContent).toBe("123%");
    expect(cellOf("AFFILIATE_CREATOR_POST_RATE_AT_APPLICATION").textContent).toBe("8.12%");
    expect(cellOf("AFFILIATE_CREATOR_COMMISSION_RATE_AT_APPLICATION").textContent).toBe("—");
    for (const key of CREATOR_COLUMNS) {
      expect(cellOf(key).classList.contains("tk-v1-table-cell-numeric")).toBe(
        key !== "AFFILIATE_CREATOR_GMV_CURRENCY",
      );
    }
  });

  it("pages the frozen search by 50, ignoring filter edits made after Search", async () => {
    serveReview();
    openDetails();
    fireEvent.click(screen.getByRole("button", { name: "Search details" }));
    await screen.findByText("1–50 of 120");
    expect(screen.getByText("creator-0")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Previous page" })).toHaveProperty("disabled", true);

    // A draft edit is not a search: it must not change which query pages.
    fireEvent.change(screen.getByLabelText("Creator Open ID"), { target: { value: "someone" } });
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    await screen.findByText("51–100 of 120");
    expect(screen.getByText("creator-50")).toBeTruthy();
    expect(screen.queryByText("creator-0")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    await screen.findByText("101–120 of 120");
    expect(screen.getByRole("button", { name: "Next page" })).toHaveProperty("disabled", true);

    expect(mocks.dataQuery).toHaveBeenCalledTimes(3);
    expect([0, 1, 2].map((index) => call(index).variables.input.offset)).toEqual([0, 50, 100]);
    for (const index of [1, 2]) {
      expect(call(index).variables.input).toEqual({ ...call(0).variables.input, offset: index * 50 });
    }
    expect(call(0).variables.input.filters).toEqual([]);
  });

  it("downloads every row of the frozen search, not just the visible page", async () => {
    serveReview();
    const createObjectURL = vi.fn(() => "blob:details");
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    openDetails();
    fireEvent.click(screen.getByRole("button", { name: /More filters/ }));
    fireEvent.click(screen.getByRole("button", { name: "Current decision" }));
    fireEvent.click(screen.getByRole("option", { name: "Ignored" }));
    fireEvent.click(screen.getByRole("button", { name: "Search details" }));
    await screen.findByText("1–50 of 120");
    fireEvent.click(screen.getByRole("button", { name: "Download all 120 rows (.xlsx)" }));
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));

    const exportCalls = mocks.dataQuery.mock.calls.slice(1).map(([options]) => options as QueryOptions);
    expect(exportCalls.map((options) => [options.variables.input.limit, options.variables.input.offset])).toEqual([
      [500, 0],
    ]);
    expect(exportCalls.every((options) => options.fetchPolicy === "no-cache")).toBe(true);
    expect(call(0).variables.input.filters).toEqual([{
      dimension: "SAMPLE_DECISION_BUCKET", operator: "IN", values: ["IGNORED"],
    }]);
    expect(exportCalls.every((options) =>
      JSON.stringify(options.variables.input.filters) ===
      JSON.stringify(call(0).variables.input.filters))).toBe(true);
    expect(mocks.buildWorkbook).toHaveBeenCalledTimes(1);
    const workbookOptions = mocks.buildWorkbook.mock.calls[0][1] as { rows: unknown[]; columns: string[] };
    expect(workbookOptions.rows).toHaveLength(120);
    expect(workbookOptions.columns).toContain("AFFILIATE_CREATOR_AVG_VIDEO_VIEWS_AT_APPLICATION");
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    click.mockRestore();
  });

  it("disables the download above 10,000 rows and asks the user to split the query", async () => {
    serveReview(10_001);
    openDetails();
    fireEvent.click(screen.getByRole("button", { name: "Search details" }));
    await screen.findByText("1–50 of 10,001");
    const download = screen.getByRole("button", { name: "Download all 10,001 rows (.xlsx)" });
    expect(download).toHaveProperty("disabled", true);
    expect(screen.getByText(/Downloads are limited to 10,000 rows/)).toBeTruthy();
  });

  it("cancels a running download without writing a file", async () => {
    serveReview();
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    openDetails();
    fireEvent.click(screen.getByRole("button", { name: "Search details" }));
    await screen.findByText("1–50 of 120");
    let release!: (value: unknown) => void;
    mocks.dataQuery.mockImplementation(() => new Promise((resolve) => (release = resolve)));

    fireEvent.click(screen.getByRole("button", { name: "Download all 120 rows (.xlsx)" }));
    await screen.findByText("Preparing 0 / 120");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Download all 120 rows (.xlsx)" })).toBeTruthy();
    release({
      data: {
        getEcommerceBiData: {
          datasetId: "AFFILIATE_SAMPLE_REVIEW_DETAIL",
          granularity: "DAILY",
          rows: detailRows(0, 120),
          pageInfo: { hasMore: false, totalRows: 120 },
        },
      },
    });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mocks.dataQuery).toHaveBeenCalledTimes(2);
    expect(mocks.buildWorkbook).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).toBeNull();
    click.mockRestore();
  });

  it("opens the order dialog from a fulfillment row and pages its orders", async () => {
    mocks.dataQuery.mockImplementation(({ variables }: QueryOptions) => {
      const datasetId = variables.input.datasetId;
      return Promise.resolve({
        data: {
          getEcommerceBiData: {
            datasetId,
            granularity: "DAILY",
            rows: datasetId === "AFFILIATE_SAMPLE_ORDER_DETAIL"
              ? [{ ORDER_DATE: "2026-09-24", ORDER_ID: "765432109876543210", CONTENT_ID: "video-1", AFFILIATE_UNITS: 2 }]
              : [{ DATE: "2026-09-24", SHOP_ID: "shop-1", SHOP_NAME: "North Shop", SHOP_ALIAS: "North", SAMPLE_APPLICATION_ID: "sample-1", CREATOR_USERNAME: "creator-1", PRODUCT_NAME: "Product" }],
            pageInfo: { hasMore: false, totalRows: 1 },
          },
        },
      });
    });
    openDetails();
    fireEvent.click(screen.getByRole("button", { name: "Record type" }));
    fireEvent.click(screen.getByRole("option", { name: "Fulfillment results" }));
    expect(mocks.dataQuery).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Search details" }));
    await screen.findByText("North Shop");
    expect(screen.getAllByText("North").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Download all 1 rows (.xlsx)" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /View orders and videos/ })).toBeNull();
    fireEvent.click(screen.getByRole("row", { name: "View orders and videos: sample-1" }));
    const dialog = await screen.findByRole("dialog", { name: "Post-application orders and content" });
    await waitFor(() => expect(within(dialog).getByText("765432109876543210")).toBeTruthy());
    expect(within(dialog).getByText("1–1 of 1")).toBeTruthy();
    expect(within(dialog).getByRole("button", { name: "Download all 1 rows (.xlsx)" })).toBeTruthy();
    const orderInput = call(1).variables.input;
    expect(orderInput).toMatchObject({
      datasetId: "AFFILIATE_SAMPLE_ORDER_DETAIL",
      limit: 50,
      offset: 0,
      filters: [{ dimension: "SAMPLE_APPLICATION_ID", operator: "IN", values: ["sample-1"] }],
    });
  });

  describe("review action time basis", () => {
    const chooseReviewTime = () => {
      fireEvent.click(screen.getByRole("button", { name: "Time basis" }));
      fireEvent.click(screen.getByRole("option", { name: "Review action time" }));
    };
    const setTime = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });

    it("starts on today 00:00 to tomorrow 00:00 of the device clock and names the device timezone", () => {
      openDetails();
      expect(screen.queryByLabelText("Start time")).toBeNull();
      chooseReviewTime();
      const today = new Date();
      const pad = (value: number) => String(value).padStart(2, "0");
      const day = (date: Date) =>
        `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
      const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
      expect((screen.getByLabelText("Start time") as HTMLInputElement).value).toBe(`${day(today)}T00:00`);
      expect((screen.getByLabelText("End time (exclusive)") as HTMLInputElement).value).toBe(
        `${day(tomorrow)}T00:00`,
      );
      expect((screen.getByLabelText("Start time") as HTMLInputElement).type).toBe("datetime-local");
      expect(screen.getByText("Device time zone GMT+08:00 (Asia/Shanghai).")).toBeTruthy();
      expect(screen.getByText("Filtering by review action time.")).toBeTruthy();
      expect(screen.queryByText("Date range is the application date.")).toBeNull();
    });

    it("sends the typed device-local bounds as UTC instants and omits the application dates", async () => {
      openDetails();
      chooseReviewTime();
      setTime("Start time", "2026-10-30T00:00");
      setTime("End time (exclusive)", "2026-10-31T00:00");
      fireEvent.click(screen.getByRole("button", { name: /More filters/ }));
      fireEvent.click(screen.getByRole("button", { name: "Current decision" }));
      fireEvent.click(screen.getByRole("option", { name: "Ignored" }));
      expect(mocks.dataQuery).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole("button", { name: "Search details" }));
      await waitFor(() => expect(mocks.dataQuery).toHaveBeenCalledTimes(1));
      const input = call(0).variables.input;
      expect(input).toMatchObject({
        datasetId: "AFFILIATE_SAMPLE_REVIEW_DETAIL",
        reviewActionAtGe: "2026-10-29T16:00:00.000Z",
        reviewActionAtLt: "2026-10-30T16:00:00.000Z",
        limit: 50,
        offset: 0,
      });
      expect(input).not.toHaveProperty("startDateGe");
      expect(input).not.toHaveProperty("endDateLt");
      expect(input.dimensions).toContain("SAMPLE_REVIEW_ACTION_AT");
      expect(input.filters).toEqual([
        { dimension: "SAMPLE_DECISION_BUCKET", operator: "IN", values: ["IGNORED"] },
      ]);
    });

    it("requests the action time for fulfillment results too", async () => {
      openDetails();
      fireEvent.click(screen.getByRole("button", { name: "Record type" }));
      fireEvent.click(screen.getByRole("option", { name: "Fulfillment results" }));
      chooseReviewTime();
      setTime("Start time", "2026-10-30T00:00");
      setTime("End time (exclusive)", "2026-10-31T00:00");
      fireEvent.click(screen.getByRole("button", { name: "Search details" }));
      await waitFor(() => expect(mocks.dataQuery).toHaveBeenCalledTimes(1));
      const input = call(0).variables.input;
      expect(input.datasetId).toBe("AFFILIATE_SAMPLE_FULFILLMENT_DETAIL");
      expect(input.dimensions).toContain("SAMPLE_REVIEW_ACTION_AT");
      expect(input).toMatchObject({
        reviewActionAtGe: "2026-10-29T16:00:00.000Z",
        reviewActionAtLt: "2026-10-30T16:00:00.000Z",
      });
    });

    it("disables Search for a reversed or over-366-day window and says why", () => {
      openDetails();
      chooseReviewTime();
      const search = () => screen.getByRole("button", { name: "Search details" });
      setTime("Start time", "2026-10-31T00:00");
      setTime("End time (exclusive)", "2026-10-30T00:00");
      expect(search()).toHaveProperty("disabled", true);
      expect(screen.getByText(/End must be after start\./)).toBeTruthy();
      setTime("Start time", "2025-10-01T00:00");
      setTime("End time (exclusive)", "2026-10-31T00:00");
      expect(search()).toHaveProperty("disabled", true);
      setTime("Start time", "2026-10-30T00:00");
      expect(search()).toHaveProperty("disabled", false);
      expect(screen.queryByText(/End must be after start\./)).toBeNull();
    });

    it("shows the action time column in device-local time, a dash when there is none", async () => {
      mocks.dataQuery.mockResolvedValue({
        data: {
          getEcommerceBiData: {
            datasetId: "AFFILIATE_SAMPLE_REVIEW_DETAIL",
            granularity: "DAILY",
            rows: [
              { ...detailRows(0, 1)[0], SAMPLE_REVIEW_ACTION_AT: "2026-10-30T08:15:42.123Z" },
              { ...detailRows(1, 1)[0], SAMPLE_REVIEW_ACTION_AT: null },
            ],
            pageInfo: { hasMore: false, totalRows: 2 },
          },
        },
      });
      openDetails();
      fireEvent.click(screen.getByRole("button", { name: "Search details" }));
      await screen.findByText("creator-0");
      const headers = screen.getAllByRole("columnheader").map((th) => th.textContent);
      const column = headers.indexOf("Review action time column");
      expect(column).toBeGreaterThanOrEqual(0);
      // Labels missing from COPY resolve to their key, which pins the decision column.
      const decisionColumn = headers.indexOf(
        "ecommerce.affiliateAnalytics.details.fields.SAMPLE_DECISION_BUCKET",
      );
      expect(decisionColumn).toBeGreaterThanOrEqual(0);
      expect(column).toBe(decisionColumn + 1);
      const bodyRows = screen.getAllByRole("row").slice(1);
      expect(within(bodyRows[0]!).getAllByRole("cell")[column]!.textContent).toBe("2026-10-30 16:15:42");
      expect(within(bodyRows[1]!).getAllByRole("cell")[column]!.textContent).toBe("—");
    });

    it("downloads the action time under a header naming the device timezone", async () => {
      serveReview();
      Object.assign(URL, { createObjectURL: vi.fn(() => "blob:details"), revokeObjectURL: vi.fn() });
      const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
      openDetails();
      chooseReviewTime();
      fireEvent.click(screen.getByRole("button", { name: "Search details" }));
      await screen.findByText("1–50 of 120");
      fireEvent.click(screen.getByRole("button", { name: "Download all 120 rows (.xlsx)" }));
      await waitFor(() => expect(click).toHaveBeenCalledTimes(1));

      const searchInput = call(0).variables.input;
      const exportCalls = mocks.dataQuery.mock.calls.slice(1).map(([options]) => options as QueryOptions);
      // The download walks the frozen search, instants included.
      expect(exportCalls[0]!.variables.input).toMatchObject({
        reviewActionAtGe: (searchInput as unknown as Record<string, unknown>).reviewActionAtGe,
        reviewActionAtLt: (searchInput as unknown as Record<string, unknown>).reviewActionAtLt,
        limit: 500,
      });
      const workbookOptions = mocks.buildWorkbook.mock.calls[0][1] as {
        columns: string[];
        label: (key: string) => string;
      };
      expect(workbookOptions.columns).toContain("SAMPLE_REVIEW_ACTION_AT");
      expect(workbookOptions.label("SAMPLE_REVIEW_ACTION_AT")).toBe(
        "Review action time column (GMT+08:00)",
      );
      expect(workbookOptions.label("DATE")).not.toContain("GMT");
      click.mockRestore();
    });

    it("bounds the order lines of a review-time search by the application's own day", async () => {
      mocks.dataQuery.mockImplementation(({ variables }: QueryOptions) => {
        const datasetId = variables.input.datasetId;
        return Promise.resolve({
          data: {
            getEcommerceBiData: {
              datasetId,
              granularity: "DAILY",
              rows: datasetId === "AFFILIATE_SAMPLE_ORDER_DETAIL"
                ? [{ ORDER_DATE: "2026-09-25", ORDER_ID: "765432109876543210", CONTENT_ID: "video-1", AFFILIATE_UNITS: 2 }]
                : [{ DATE: "2026-09-24", SHOP_ID: "shop-1", SHOP_NAME: "North Shop", SAMPLE_APPLICATION_ID: "sample-1", CREATOR_USERNAME: "creator-1" }],
              pageInfo: { hasMore: false, totalRows: 1 },
            },
          },
        });
      });
      openDetails();
      fireEvent.click(screen.getByRole("button", { name: "Record type" }));
      fireEvent.click(screen.getByRole("option", { name: "Fulfillment results" }));
      chooseReviewTime();
      fireEvent.click(screen.getByRole("button", { name: "Search details" }));
      await screen.findByText("North Shop");
      fireEvent.click(screen.getByRole("row", { name: "View orders and videos: sample-1" }));
      await screen.findByRole("dialog", { name: "Post-application orders and content" });
      await waitFor(() => expect(mocks.dataQuery).toHaveBeenCalledTimes(2));
      expect(call(1).variables.input).toMatchObject({
        datasetId: "AFFILIATE_SAMPLE_ORDER_DETAIL",
        startDateGe: "2026-09-24",
        endDateLt: "2026-09-25",
      });
    });
  });
});

describe("AffiliateAnalyticsPage Explore", () => {
  it("does not query until Run and resets to Sample metrics on contract switch", async () => {
    render(<AnalyticsPage />);
    fireEvent.click(screen.getByRole("tab", { name: "Explore" }));

    expect(mocks.dataQuery).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("radio", { name: "Sample conversion" }));
    expect(screen.getAllByText("Applications").length).toBeGreaterThan(0);
    expect(mocks.dataQuery).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    await waitFor(() => expect(mocks.dataQuery).toHaveBeenCalledTimes(1));
  });

  it("continues from the backend nextOffset instead of the rendered row count", async () => {
    const result = (
      rows: Array<Record<string, unknown>>,
      hasMore: boolean,
      nextOffset: number | null,
    ) => ({
      data: {
        getEcommerceBiData: {
          datasetId: "AFFILIATE_PLATFORM_PERFORMANCE_DAILY",
          granularity: "DAILY",
          totalCount: rows.length,
          rows,
          columns: [
            { key: "DATE", label: "Date", dimension: "DATE", metric: null },
            {
              key: "AFFILIATE_NET_GMV_USD",
              label: "Net GMV USD",
              dimension: null,
              metric: "AFFILIATE_NET_GMV_USD",
            },
          ],
          pageInfo: { hasMore, nextOffset },
          freshness: { asOf: "2026-08-23T12:00:00Z", stale: false, warnings: [] },
        },
      },
    });
    mocks.dataQuery
      .mockResolvedValueOnce(result([{ DATE: "2026-08-23", AFFILIATE_NET_GMV_USD: 125 }], true, 37))
      .mockResolvedValueOnce(
        result([{ DATE: "2026-08-22", AFFILIATE_NET_GMV_USD: 80 }], false, null),
      );
    render(<AnalyticsPage />);
    fireEvent.click(screen.getByRole("tab", { name: "Explore" }));
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Load more" })).toBeTruthy());

    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    await waitFor(() => expect(mocks.dataQuery).toHaveBeenCalledTimes(2));

    expect(mocks.dataQuery.mock.calls[1]?.[0]?.variables.input.offset).toBe(37);
  });

  it("localizes the filter operator and sort direction instead of showing raw codes", () => {
    const { container } = render(<AnalyticsPage />);
    fireEvent.click(screen.getByRole("tab", { name: "Explore" }));

    const explore = container.querySelector('[data-tutorial-id="affiliate-analytics-explore"]')!;
    expect(within(explore as HTMLElement).getByText("Is one of")).toBeTruthy();
    expect(within(explore as HTMLElement).getByText("Descending")).toBeTruthy();
    expect(within(explore as HTMLElement).queryByText("NOT IN")).toBeNull();
    expect(explore.querySelectorAll("select")).toHaveLength(0);
  });

  it("offers decision origin only for Sample and clears it on contract switch", () => {
    render(<AnalyticsPage />);
    fireEvent.click(screen.getByRole("tab", { name: "Explore" }));
    expect(screen.queryByRole("checkbox", { name: "Decision origin" })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Sample conversion" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Decision origin" }));
    expect(screen.getByRole("checkbox", { name: "Decision origin" })).toHaveProperty("checked", true);
    fireEvent.click(screen.getByRole("radio", { name: "Platform performance" }));
    expect(screen.queryByRole("checkbox", { name: "Decision origin" })).toBeNull();
  });
});
