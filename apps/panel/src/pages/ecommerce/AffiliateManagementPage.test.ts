import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { GQL } from "@rivonclaw/core";
import i18n from "../../i18n/index.js";
import {
  agentWorkTableActions,
  advanceAffiliateProposalPageCursorStack,
  affiliateProposalPageCursor,
  affiliateProposalPagedQueryKey,
  affiliateProposalPageQueryKey,
  appendAffiliateProposalPageBuffer,
  creatorTikTokProfileUrl,
  creatorSellerUidLockedHintKey,
  initialAffiliateProposalPageCursorStack,
  parseAffiliateProposalPageSize,
  resetAffiliateProposalPageCursorStack,
  resizeAffiliateProposalPageCursorStack,
  retreatAffiliateProposalPageCursorStack,
  applyAffiliateProposalChange,
  affiliateModelStagePresentation,
  affiliateExpectedSalesModelAvailabilityState,
  affiliateCommissionPercentToBps,
  affiliateCommissionPercentRange,
  affiliateDelimitedIdentifiers,
  affiliateSellerSafeMetrics,
  emptyAffiliateProposalPageBuffer,
  formatExpectedSalesUnits,
  getProposalActionProductId,
  groupAgentWorkBundles,
  hydrateAffiliateProposalProjection,
  latestManualTagChange,
  latestSystemTagChange,
  mergeAffiliateProposalPage,
  parseAffiliateEscalationSnapshot,
  proposalManualTagRows,
  predictionEvidenceHighlightTarget,
  predictionSignalFallbackLabel,
  resolvePredictionEvidenceState,
  proposalSampleDecisionOverrideTarget,
  proposalSampleReviewRows,
  proposalSkuStockItems,
  affiliateHistoryPartLabel,
  relationshipTimelineDetail,
  relationshipTimelineEventDetailLines,
  relationshipTimelineLane,
  replaceAffiliateProposalPageBuffer,
  selectAffiliateProposalItems,
  sortAffiliateProposalsNewestFirst,
  sortAffiliateCreatorMessagesOldestFirst,
  proposalMessageWasDelivered,
  reconcileAgendaProcessingStatusWithPendingProposals,
  resolveProposalMessageDisplay,
  summarizeSampleProposalReviewRows,
} from "./AffiliateManagementPage.js";

describe("AffiliateManagementPage proposal source", () => {
  it("allows authorized shops in manual Creator CRM without Agent activation", () => {
    const source = readFileSync(
      resolve(import.meta.dirname, "AffiliateManagementPage.tsx"),
      "utf8",
    );
    const shopFilter = source.match(
      /const affiliateShops = entityStore\.shops\.filter\([\s\S]*?\n  \);/,
    )?.[0];
    expect(shopFilter).toContain("GQL.ShopAuthStatus.Authorized");
    expect(shopFilter).toContain("GQL.ShopPlatform.TiktokShop");
    expect(shopFilter).not.toContain("affiliateService");
  });

  it("orders Creator communication from oldest to newest", () => {
    const message = (
      messageRef: string,
      createdAt: string,
    ): GQL.AffiliateCreatorMessageHistoryItem =>
      ({
        channel: GQL.AffiliateMessageChannel.PlatformChat,
        direction: GQL.AffiliateCreatorMessageDirection.Creator,
        messageRef,
        createdAt,
        parts: [],
      }) as unknown as GQL.AffiliateCreatorMessageHistoryItem;

    expect(
      sortAffiliateCreatorMessagesOldestFirst([
        message("newest", "2026-08-28T05:54:20.000Z"),
        message("oldest", "2026-08-27T10:38:29.000Z"),
        message("middle", "2026-08-28T01:30:02.000Z"),
      ]).map((item) => item.messageRef),
    ).toEqual(["oldest", "middle", "newest"]);
  });

  const proposal = (
    id: string,
    status: string,
    type = "SEND_MESSAGE",
    shopId = "shop-1",
  ): GQL.ActionProposal =>
    ({
      id,
      status,
      type,
      focusShopId: shopId,
      steps: [],
      creatorRelationship: null,
    }) as unknown as GQL.ActionProposal;

  it("appends cursor pages without duplicating proposals", () => {
    expect(
      mergeAffiliateProposalPage(
        [proposal("proposal-1", "PENDING"), proposal("proposal-2", "PENDING")],
        [proposal("proposal-2", "PENDING"), proposal("proposal-3", "PENDING")],
      ).map((item) => item.id),
    ).toEqual(["proposal-1", "proposal-2", "proposal-3"]);
  });

  it("advances the pending stream beyond the second 20-item page", () => {
    const queryKey = affiliateProposalPageQueryKey({
      userId: "user-1",
      status: GQL.ActionProposalStatus.Pending,
    });
    const proposalRange = (start: number, end: number) =>
      Array.from({ length: end - start + 1 }, (_, index) =>
        proposal(`proposal-${start + index}`, "PENDING"),
      );

    const firstPage = replaceAffiliateProposalPageBuffer(queryKey, {
      items: proposalRange(1, 20),
      nextCursor: "cursor-after-20",
      hasMore: true,
    });
    const secondPage = appendAffiliateProposalPageBuffer(firstPage, queryKey, {
      items: proposalRange(21, 40),
      nextCursor: "cursor-after-40",
      hasMore: true,
    });
    const thirdPage = appendAffiliateProposalPageBuffer(secondPage, queryKey, {
      items: proposalRange(41, 60),
      nextCursor: "cursor-after-60",
      hasMore: true,
    });

    expect(secondPage.nextCursor).toBe("cursor-after-40");
    expect(thirdPage.items).toHaveLength(60);
    expect(thirdPage.items.at(-1)?.id).toBe("proposal-60");
    expect(thirdPage.nextCursor).toBe("cursor-after-60");
  });

  it("places Creator and operator activity on opposite timeline lanes", () => {
    const timelineItem = (
      overrides: Partial<GQL.AffiliateRelationshipTimelineItem>,
    ): GQL.AffiliateRelationshipTimelineItem =>
      ({
        id: "timeline-1",
        kind: GQL.AffiliateRelationshipTimelineItemKind.BusinessEvent,
        occurredAt: "2026-08-27T00:00:00.000Z",
        relatedIds: {},
        summary: "",
        ...overrides,
      }) as GQL.AffiliateRelationshipTimelineItem;

    expect(
      relationshipTimelineLane(
        timelineItem({
          message: {
            channel: GQL.AffiliateMessageChannel.PlatformChat,
            direction: GQL.AffiliateCreatorMessageDirection.Creator,
          },
        }),
      ),
    ).toBe("creator");
    expect(
      relationshipTimelineLane(timelineItem({ actorRole: GQL.AffiliateLifecycleActorRole.Staff })),
    ).toBe("operator");
    expect(
      relationshipTimelineLane(timelineItem({ actorRole: GQL.AffiliateLifecycleActorRole.System })),
    ).toBe("system");
  });

  it("removes a locally decided proposal from the pending queue", () => {
    expect(
      applyAffiliateProposalChange(
        [proposal("proposal-1", "PENDING"), proposal("proposal-2", "PENDING")],
        proposal("proposal-1", "APPROVED"),
        { status: "PENDING" as never },
      ).map((item) => item.id),
    ).toEqual(["proposal-2"]);
  });

  it("routes a changed proposal to shop lists by its acted-on shop set, not the fabricated focus shop", () => {
    const multiShop = {
      ...proposal("proposal-multi", "PENDING"),
      shopIds: ["shop-1", "shop-2"],
    } as GQL.ActionProposal;
    expect(
      applyAffiliateProposalChange([], multiShop, { shopId: "shop-2" }).map((item) => item.id),
    ).toEqual(["proposal-multi"]);
    expect(applyAffiliateProposalChange([], multiShop, { shopId: "shop-3" })).toEqual([]);

    // The fabricated focus shop no longer routes: a proposal whose honest set
    // excludes the filter shop stays out even when focusShopId names it.
    const fabricated = {
      ...proposal("proposal-fabricated", "PENDING", "SEND_MESSAGE", "shop-9"),
      shopIds: ["shop-1"],
    } as GQL.ActionProposal;
    expect(applyAffiliateProposalChange([], fabricated, { shopId: "shop-9" })).toEqual([]);

    // A shopless direct proposal reaches a shop list only through its
    // relationship coverage; relationship-level views own it otherwise.
    const direct = {
      ...proposal("proposal-direct", "PENDING"),
      shopIds: [],
      creatorRelationship: { shopStates: [{ shopId: "shop-1" }] },
    } as unknown as GQL.ActionProposal;
    expect(
      applyAffiliateProposalChange([], direct, { shopId: "shop-1" }).map((item) => item.id),
    ).toEqual(["proposal-direct"]);
    expect(applyAffiliateProposalChange([], direct, { shopId: "shop-9" })).toEqual([]);
  });

  it("moves a changed proposal to the front when viewing all statuses", () => {
    const updated = applyAffiliateProposalChange(
      [proposal("proposal-1", "PENDING"), proposal("proposal-2", "PENDING")],
      proposal("proposal-2", "REJECTED"),
      {},
    );

    expect(updated.map((item) => `${item.id}:${item.status}`)).toEqual([
      "proposal-2:REJECTED",
      "proposal-1:PENDING",
    ]);
  });

  it("routes realtime proposal changes by the frozen Business Developer snapshot", () => {
    const owned = {
      ...proposal("proposal-owned", "PENDING"),
      businessDeveloperIdSnapshot: "bd-1",
    } as unknown as GQL.ActionProposal;
    const other = {
      ...owned,
      id: "proposal-other",
      businessDeveloperIdSnapshot: "bd-2",
    } as unknown as GQL.ActionProposal;
    const reassigned = {
      ...other,
      id: owned.id,
    } as GQL.ActionProposal;

    expect(applyAffiliateProposalChange([], owned, { businessDeveloperId: "bd-1" })).toEqual([
      owned,
    ]);
    expect(applyAffiliateProposalChange([], other, { businessDeveloperId: "bd-1" })).toEqual([]);
    expect(
      applyAffiliateProposalChange([owned], reassigned, { businessDeveloperId: "bd-1" }),
    ).toEqual([]);
  });

  it("keeps realtime own and public proposal lists separate by frozen owner", () => {
    const own = { ...proposal("own", "PENDING"), businessDeveloperIdSnapshot: "bd-1" } as GQL.ActionProposal;
    const publicProposal = { ...proposal("public", "PENDING"), businessDeveloperIdSnapshot: null } as GQL.ActionProposal;
    expect(applyAffiliateProposalChange([], own, { businessDeveloperId: "__UNASSIGNED__" })).toEqual([]);
    expect(applyAffiliateProposalChange([], publicProposal, { businessDeveloperId: "__MY_BD__" })).toEqual([]);
    expect(applyAffiliateProposalChange([], publicProposal, { businessDeveloperId: "__UNASSIGNED__" })).toEqual([publicProposal]);
    expect(applyAffiliateProposalChange([], own, { businessDeveloperId: "__MY_BD__" })).toEqual([own]);
    expect(applyAffiliateProposalChange([publicProposal], publicProposal, { businessDeveloperId: "bd-1" })).toEqual([]);
  });

  it("orders the proposal timeline by creation time, not later status updates", () => {
    const older = {
      ...proposal("proposal-older", "PENDING"),
      createdAt: "2026-08-13T01:00:00.000Z",
      updatedAt: "2026-08-13T09:00:00.000Z",
    } as GQL.ActionProposal;
    const newer = {
      ...proposal("proposal-newer", "PENDING"),
      createdAt: "2026-08-13T02:00:00.000Z",
      updatedAt: "2026-08-13T02:00:00.000Z",
    } as GQL.ActionProposal;

    expect(sortAffiliateProposalsNewestFirst([older, newer]).map((item) => item.id)).toEqual([
      "proposal-newer",
      "proposal-older",
    ]);
  });

  it("groups rewrite versions into one Agent work bundle", () => {
    const rootId = "proposal-v1";
    const revisionHistory = [
      {
        id: rootId,
        type: GQL.ActionProposalType.SendMessage,
        status: GQL.ActionProposalStatus.Superseded,
        operatorSummary: "First draft",
        revisionNumber: 1,
        revisionRootProposalId: rootId,
        createdAt: "2026-08-13T01:00:00.000Z",
        updatedAt: "2026-08-13T01:10:00.000Z",
      },
      {
        id: "proposal-v2",
        type: GQL.ActionProposalType.NoActionNeeded,
        status: GQL.ActionProposalStatus.Executed,
        operatorSummary: "No reply needed after rewrite",
        revisionNumber: 2,
        revisionOfProposalId: rootId,
        revisionRootProposalId: rootId,
        createdAt: "2026-08-13T01:15:00.000Z",
        updatedAt: "2026-08-13T01:15:00.000Z",
      },
    ] as GQL.ActionProposalRevisionSummary[];
    const v1 = {
      ...proposal(rootId, "SUPERSEDED"),
      revisionNumber: 1,
      revisionRootProposalId: rootId,
      revisionHistory,
      createdAt: revisionHistory[0]!.createdAt,
    } as GQL.ActionProposal;
    const v2 = {
      ...proposal("proposal-v2", "EXECUTED", "NO_ACTION_NEEDED"),
      revisionNumber: 2,
      revisionOfProposalId: rootId,
      revisionRootProposalId: rootId,
      revisionHistory,
      createdAt: revisionHistory[1]!.createdAt,
    } as GQL.ActionProposal;

    expect(groupAgentWorkBundles([v1, v2])).toEqual([
      expect.objectContaining({
        rootProposalId: rootId,
        proposal: v2,
        revisionHistory,
      }),
    ]);
  });

  it("accepts a realtime proposal that targets the selected shop through a secondary step", () => {
    const multiShopProposal = {
      ...proposal("proposal-2", "PENDING", "SEND_MESSAGE", "shop-1"),
      steps: [{ shopId: "shop-2" }],
    } as GQL.ActionProposal;

    expect(
      applyAffiliateProposalChange([], multiShopProposal, { shopId: "shop-2" as never }),
    ).toEqual([multiShopProposal]);
  });

  it("keeps proposal pagination state isolated by account and filters", () => {
    const pendingKey = affiliateProposalPageQueryKey({
      userId: "user-1",
      status: "PENDING" as never,
    });
    const approvedKey = affiliateProposalPageQueryKey({
      userId: "user-1",
      status: "APPROVED" as never,
    });
    const otherUserKey = affiliateProposalPageQueryKey({
      userId: "user-2",
      status: "PENDING" as never,
    });
    const businessDeveloperKey = affiliateProposalPageQueryKey({
      userId: "user-1",
      businessDeveloperId: "bd-1",
      status: "PENDING" as never,
    });
    const pendingPage = {
      items: [proposal("proposal-1", "PENDING")],
      nextCursor: "cursor-1",
      hasMore: true,
    };
    const pending = replaceAffiliateProposalPageBuffer(pendingKey, pendingPage as never);

    expect(pending.queryKey).not.toBe(approvedKey);
    expect(pending.queryKey).not.toBe(otherUserKey);
    expect(pending.queryKey).not.toBe(businessDeveloperKey);
    expect(emptyAffiliateProposalPageBuffer(approvedKey).items).toEqual([]);
    expect(
      appendAffiliateProposalPageBuffer(pending, approvedKey, {
        items: [proposal("proposal-2", "APPROVED")],
        nextCursor: null,
        hasMore: false,
      } as never),
    ).toBe(pending);
  });

  it("pages all Agent work with a cursor stack: next pushes, previous pops", () => {
    const filterKey = affiliateProposalPageQueryKey({ userId: "user-1" });
    const first = initialAffiliateProposalPageCursorStack(filterKey);
    expect(first).toEqual({ filterKey, pageSize: 25, pageIndex: 0, cursors: [null] });
    expect(affiliateProposalPageCursor(first)).toBeNull();

    const second = advanceAffiliateProposalPageCursorStack(first, "cursor-1");
    expect(second.pageIndex).toBe(1);
    expect(second.cursors).toEqual([null, "cursor-1"]);
    expect(affiliateProposalPageCursor(second)).toBe("cursor-1");

    const third = advanceAffiliateProposalPageCursorStack(second, "cursor-2");
    expect(third.pageIndex).toBe(2);
    expect(third.cursors).toEqual([null, "cursor-1", "cursor-2"]);

    const backToSecond = retreatAffiliateProposalPageCursorStack(third);
    expect(backToSecond.pageIndex).toBe(1);
    expect(backToSecond.cursors).toEqual([null, "cursor-1"]);
    expect(affiliateProposalPageCursor(backToSecond)).toBe("cursor-1");

    // A page without a next cursor cannot advance; page 0 cannot retreat.
    expect(advanceAffiliateProposalPageCursorStack(third, null)).toBe(third);
    expect(retreatAffiliateProposalPageCursorStack(first)).toBe(first);

    // Every displayed page gets its own buffer key so a late response for
    // another page can never replace the page on screen.
    expect(affiliateProposalPagedQueryKey(filterKey, first)).not.toBe(
      affiliateProposalPagedQueryKey(filterKey, second),
    );
    expect(affiliateProposalPagedQueryKey(filterKey, second)).toBe(
      affiliateProposalPagedQueryKey(filterKey, backToSecond),
    );
  });

  it("resets server-side proposal pagination when the search changes", () => {
    const firstKey = affiliateProposalPageQueryKey({ userId: "seller-1", search: " UID-001 " });
    expect(firstKey).toBe(affiliateProposalPageQueryKey({ userId: "seller-1", search: "UID-001" }));
    const nextKey = affiliateProposalPageQueryKey({ userId: "seller-1", search: "UID-002" });
    const pageTwo = advanceAffiliateProposalPageCursorStack(initialAffiliateProposalPageCursorStack(firstKey), "old-cursor");
    const reset = resetAffiliateProposalPageCursorStack(pageTwo, nextKey);
    expect(reset.pageIndex).toBe(0);
    expect(affiliateProposalPageCursor(reset)).toBeNull();
    expect(appendAffiliateProposalPageBuffer(emptyAffiliateProposalPageBuffer(firstKey), nextKey, {
      items: [proposal("stale", "PENDING")], hasMore: false, nextCursor: null,
    }).items).toEqual([]);
  });

  it("passes Agent search to the server instead of filtering only loaded proposals", () => {
    const source = readFileSync(resolve(import.meta.dirname, "AffiliateManagementPage.tsx"), "utf8");
    const query = source.slice(source.indexOf("const proposalPages ="), source.indexOf("const loadedProposals ="));
    expect(query).toContain("search: debouncedAttentionSearch || null");
    expect(source).not.toContain("filterActionProposals(");
  });

  it("returns the paged Agent work view to page 0 when filters or page size change", () => {
    const pendingKey = affiliateProposalPageQueryKey({
      userId: "user-1",
      status: "PENDING" as never,
    });
    const approvedKey = affiliateProposalPageQueryKey({
      userId: "user-1",
      status: "APPROVED" as never,
    });
    const deep = advanceAffiliateProposalPageCursorStack(
      advanceAffiliateProposalPageCursorStack(
        initialAffiliateProposalPageCursorStack(pendingKey, 50),
        "cursor-1",
      ),
      "cursor-2",
    );

    expect(resetAffiliateProposalPageCursorStack(deep, pendingKey)).toBe(deep);
    const refiltered = resetAffiliateProposalPageCursorStack(deep, approvedKey);
    expect(refiltered).toEqual({
      filterKey: approvedKey,
      pageSize: 50,
      pageIndex: 0,
      cursors: [null],
    });

    expect(resizeAffiliateProposalPageCursorStack(deep, 50)).toBe(deep);
    const resized = resizeAffiliateProposalPageCursorStack(deep, 25);
    expect(resized).toEqual({ filterKey: pendingKey, pageSize: 25, pageIndex: 0, cursors: [null] });

    expect(parseAffiliateProposalPageSize("25")).toBe(25);
    expect(parseAffiliateProposalPageSize("50")).toBe(50);
    expect(() => parseAffiliateProposalPageSize("20")).toThrow(/page size/);
  });

  it("pages the all-Agent-work tab while the pending tab keeps its load-more stream", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );

    expect(page).toContain('const pagedProposalView = agentWorkspaceView === "ALL";');
    expect(page).toContain('workbenchTab === "ALL_AGENT" &&');
    expect(page).toContain('<TkPanelFooter data-tutorial-id="affiliate-agent-work-pagination">');
    expect(page).toContain("page={activeProposalPageStack.pageIndex + 1}");
    expect(page).toContain("options: AFFILIATE_PROPOSAL_PAGE_SIZE_OPTIONS");
    expect(page).not.toContain("ecommerce.affiliateWorkspace.proposalPagination");
    expect(page).toContain(
      'workbenchTab === "PENDING_AGENT" && (hasMoreProposals || loadingMoreProposals)',
    );
    expect(page).not.toContain(
      '(workbenchTab === "PENDING_AGENT" || workbenchTab === "ALL_AGENT") &&\n          (hasMoreProposals',
    );
    expect(page).not.toContain("IntersectionObserver");
  });

  it("treats an empty query result as authoritative", () => {
    expect(selectAffiliateProposalItems([], [{ id: "stale-pending-proposal" }])).toEqual([]);
  });

  it("uses stored proposals only before the query has returned data", () => {
    const stored = [{ id: "cached-proposal" }];

    expect(selectAffiliateProposalItems(undefined, stored)).toBe(stored);
  });

  it("prefers non-empty query results over stored proposals", () => {
    const queried = [{ id: "authoritative-proposal" }];

    expect(selectAffiliateProposalItems(queried, [{ id: "stale-proposal" }])).toBe(queried);
  });

  it("keeps fresh list metrics when the cached proposal projection lacks new fields", () => {
    const queried = {
      ...proposal("proposal-with-metrics", "PENDING"),
      creatorFollowerCount: 105_800,
      creatorAverageVideoViews: 835,
      creatorEngagementRate: 0.0166,
      creatorShoppableVideoCount: 34,
    } as GQL.ActionProposal;

    const hydrated = hydrateAffiliateProposalProjection(
      {
        proposal: proposal("proposal-with-metrics", "PENDING"),
      },
      queried,
    );

    expect(hydrated).toMatchObject({
      creatorFollowerCount: 105_800,
      creatorAverageVideoViews: 835,
      creatorEngagementRate: 0.0166,
      creatorShoppableVideoCount: 34,
    });
  });

  const signalFixture = (
    family: "EXPECTED_SALES" | "HUMAN_DECISION",
    overrides: Record<string, unknown> = {},
  ) => ({
    family,
    status: "NOT_AVAILABLE",
    selection: {
      requestedScope: "SHOP",
      effectiveScope: null,
      modelVersion: null,
      evaluatedScopes: [],
    },
    error: null,
    value: null,
    ...overrides,
  });

  const evidenceFixture = (
    mode:
      | "EXPECTED_SALES_TRUSTED"
      | "MERCHANT_APPROVAL_TENDENCY"
      | "NO_MODEL_SIGNAL"
      | "MODEL_SIGNAL_ERROR",
    overrides: {
      expectedSales?: Record<string, unknown>;
      humanDecision?: Record<string, unknown>;
    } = {},
  ) =>
    ({
      evidenceMode: mode,
      expectedSales: signalFixture("EXPECTED_SALES", overrides.expectedSales),
      humanDecision: signalFixture("HUMAN_DECISION", overrides.humanDecision),
    }) as unknown as GQL.AffiliatePredictionEvidence;

  it.each([
    ["EXPECTED_SALES_TRUSTED", "EXPECTED_SALES"],
    ["MERCHANT_APPROVAL_TENDENCY", "HUMAN_DECISION"],
    ["NO_MODEL_SIGNAL", "NONE"],
    ["MODEL_SIGNAL_ERROR", "NONE"],
  ] as const)(
    "maps the frozen evidence mode 1:1 to the highlight target: %s → %s",
    (mode, expected) => {
      expect(predictionEvidenceHighlightTarget({ evidenceMode: mode })).toBe(expected);
    },
  );

  it("classifies the typed evidence field: evidence / request failure / contract violation", () => {
    expect(resolvePredictionEvidenceState(null)).toBeNull();

    const withEvidence = resolvePredictionEvidenceState({
      status: "OK",
      predictionEvidence: evidenceFixture("EXPECTED_SALES_TRUSTED", {
        expectedSales: {
          status: "READY",
          value: { units: 2.4, reliability: "TRUSTED", reliabilityReasons: [] },
        },
      }),
    });
    expect(withEvidence?.kind).toBe("EVIDENCE");
    expect(
      withEvidence?.kind === "EVIDENCE"
        ? withEvidence.evidence.expectedSales.value?.units
        : undefined,
    ).toBe(2.4);

    // Evidence null + snapshot status not OK = the request itself failed:
    // rendered from the snapshot's own status/message, not as a violation.
    expect(
      resolvePredictionEvidenceState({
        status: "SERVICE_ERROR",
        message: "prediction backend unreachable",
      }),
    ).toEqual({
      kind: "REQUEST_FAILED",
      status: "SERVICE_ERROR",
      message: "prediction backend unreachable",
    });

    // Snapshot OK but the typed evidence field is absent = contract violation.
    expect(resolvePredictionEvidenceState({ status: "OK" })).toEqual({
      kind: "CONTRACT_VIOLATION",
    });
    // Legacy payloads inside `output` are ignored entirely — no fallback.
    expect(
      resolvePredictionEvidenceState({
        status: "OK",
        output: { legacyFlatStatusField: "OK", legacyUnitsField: 2.4 },
      }),
    ).toEqual({ kind: "CONTRACT_VIOLATION" });
  });

  it("renders signal fallbacks from the family's own error code and never from a status", () => {
    expect(predictionSignalFallbackLabel({ status: "READY", error: null }, "不可用")).toBeNull();
    // NOT_AVAILABLE is the sanctioned absence: plain text, no parenthetical,
    // even when a stray error object is present.
    expect(
      predictionSignalFallbackLabel(
        { status: "NOT_AVAILABLE", error: { code: "DATA_NOT_READY" } },
        "不可用",
      ),
    ).toBe("不可用");
    expect(
      predictionSignalFallbackLabel(
        { status: "ERROR", error: { code: "SERVICE_ERROR" } },
        "不可用",
      ),
    ).toBe("不可用 (SERVICE_ERROR)");
    expect(predictionSignalFallbackLabel({ status: "ERROR", error: null }, "不可用")).toBe(
      "不可用 (ERROR)",
    );
    // "不可用 (OK)" must be impossible: the signal status is never printed.
    for (const status of ["READY", "NOT_AVAILABLE", "ERROR"] as const) {
      const label = predictionSignalFallbackLabel(
        { status, error: { code: "ARTIFACT_INVALID" } },
        "不可用",
      );
      expect(label ?? "").not.toContain("(OK)");
    }
  });

  it("keeps every Sample Application decision in one proposal and binds its exact prediction", () => {
    const multiSampleProposal = {
      ...proposal("proposal-multi", "PENDING", "REVIEW_SAMPLE_APPLICATION"),
      sampleReviewIntent: {
        sampleApplicationRecordId: "sample-1",
        platformApplicationId: "platform-1",
        decision: "APPROVE",
      },
      predictionSnapshots: [
        {
          sourceCacheId: "prediction-2",
          status: "OK",
          capturedAt: "2026-08-13T02:00:00.000Z",
          predictionEvidence: evidenceFixture("EXPECTED_SALES_TRUSTED", {
            expectedSales: {
              status: "READY",
              value: { units: 0.22, reliability: "TRUSTED", reliabilityReasons: [] },
            },
          }),
          subject: { sampleApplicationRecordId: "sample-2" },
          resolvedContext: { productId: "product-2", productTitle: "Product two" },
        },
        {
          sourceCacheId: "prediction-1",
          status: "OK",
          capturedAt: "2026-08-13T01:00:00.000Z",
          predictionEvidence: evidenceFixture("EXPECTED_SALES_TRUSTED", {
            expectedSales: {
              status: "READY",
              value: { units: 3.75, reliability: "TRUSTED", reliabilityReasons: [] },
            },
          }),
          subject: { sampleApplicationRecordId: "sample-1" },
          resolvedContext: { productId: "product-1", productTitle: "Product one" },
        },
      ],
      steps: [
        {
          stepId: "step-1",
          shopId: "shop-1",
          type: "REVIEW_SAMPLE_APPLICATION",
          productId: "product-1",
          sampleApplicationRecordId: "sample-1",
          predictionCacheIds: ["prediction-1"],
          sampleReviewIntent: {
            sampleApplicationRecordId: "sample-1",
            platformApplicationId: "platform-1",
            decision: "APPROVE",
          },
        },
        {
          stepId: "step-2",
          shopId: "shop-2",
          type: "REVIEW_SAMPLE_APPLICATION",
          productId: "product-2",
          sampleApplicationRecordId: "sample-2",
          predictionCacheIds: ["prediction-2"],
          sampleReviewIntent: {
            sampleApplicationRecordId: "sample-2",
            platformApplicationId: "platform-2",
            decision: "REJECT",
            rejectReason: "OTHER",
            rejectReasonExplanation: "Creator quality evidence is below the shop requirement.",
          },
        },
      ],
    } as unknown as GQL.ActionProposal;

    const rows = proposalSampleReviewRows(multiSampleProposal);

    expect(rows).toHaveLength(2);
    expect(rows.every((row) => !Object.prototype.hasOwnProperty.call(row, "operatorSummary"))).toBe(
      true,
    );
    expect(
      rows.map((row) => ({
        sampleId: row.sampleApplicationRecordId,
        decision: row.decision,
        productTitle: row.productTitle,
        expectedSalesUnits: (() => {
          const state = resolvePredictionEvidenceState(row.predictionSnapshot);
          return state?.kind === "EVIDENCE" ? state.evidence.expectedSales.value?.units : undefined;
        })(),
        rejectReason: row.rejectReason,
        rejectReasonExplanation: row.rejectReasonExplanation,
      })),
    ).toEqual([
      {
        sampleId: "sample-1",
        decision: "APPROVE",
        productTitle: "Product one",
        expectedSalesUnits: 3.75,
        rejectReason: null,
        rejectReasonExplanation: null,
      },
      {
        sampleId: "sample-2",
        decision: "REJECT",
        productTitle: "Product two",
        expectedSalesUnits: 0.22,
        rejectReason: "OTHER",
        rejectReasonExplanation: "Creator quality evidence is below the shop requirement.",
      },
    ]);
    expect(summarizeSampleProposalReviewRows(rows)).toEqual({
      approveCount: 1,
      rejectCount: 1,
    });
  });

  it("resolves every Sample product of a bundle from the per-product summaries", () => {
    // The singular productSummary only ever carries the primary product, so a
    // two-product bundle used to leave the second row untitled and stockless.
    const bundle = {
      ...proposal("proposal-two-products", "PENDING", "REVIEW_SAMPLE_APPLICATION"),
      productId: "product-1",
      productSummary: { productId: "product-1", title: "Primary rope", totalAvailableQuantity: 18 },
      productSummaries: [
        { productId: "product-1", title: "Primary rope", totalAvailableQuantity: 18 },
        {
          productId: "product-2",
          title: "Second rope",
          coverImage: "https://cdn.example/rope-2.jpg",
          priceMin: "10.00",
          priceMax: "12.00",
          totalAvailableQuantity: null,
          skus: [{ skuId: "sku-2", sellerSku: "ROPE-2", totalAvailableQuantity: null }],
        },
      ],
      steps: [
        {
          stepId: "step-1",
          shopId: "shop-1",
          type: "REVIEW_SAMPLE_APPLICATION",
          productId: "product-1",
          sampleReviewIntent: {
            sampleApplicationRecordId: "sample-1",
            platformApplicationId: "platform-1",
            decision: "APPROVE",
          },
        },
        {
          stepId: "step-2",
          shopId: "shop-1",
          type: "REVIEW_SAMPLE_APPLICATION",
          productId: "product-2",
          sampleReviewIntent: {
            sampleApplicationRecordId: "sample-2",
            platformApplicationId: "platform-2",
            decision: "REJECT",
            rejectReason: "OUT_OF_STOCK",
          },
        },
      ],
    } as unknown as GQL.ActionProposal;

    const rows = proposalSampleReviewRows(bundle);

    expect(
      rows.map((row) => ({
        productId: row.productId,
        productTitle: row.productTitle,
        productSellerSku: row.productSellerSku,
        stock: row.productTotalAvailableQuantity,
        coverImage: row.productSummary?.coverImage ?? null,
      })),
    ).toEqual([
      {
        productId: "product-1",
        productTitle: "Primary rope",
        productSellerSku: null,
        stock: 18,
        coverImage: null,
      },
      {
        productId: "product-2",
        productTitle: "Second rope",
        productSellerSku: "ROPE-2",
        // Null means the backend could not sum stock, never zero.
        stock: null,
        coverImage: "https://cdn.example/rope-2.jpg",
      },
    ]);
  });

  it("lists each SKU's own stock, deduplicating repeated applications only within the same shop", () => {
    const bundle = {
      ...proposal("sku-inventory", "PENDING", "REVIEW_SAMPLE_APPLICATION"),
      productSummaries: [
        {
          productId: "product-1",
          title: "Gold rope necklace",
          totalAvailableQuantity: 999,
          skus: [
            { skuId: "sku-1", sellerSku: " ROPE-GOLD-18 ", totalAvailableQuantity: 7 },
            { skuId: "sku-2", sellerSku: "  ", totalAvailableQuantity: 0 },
            { skuId: "sku-3", totalAvailableQuantity: null },
          ],
        },
      ],
      steps: ["shop-1", "shop-1", "shop-2"].map((shopId, index) => ({
        stepId: `step-${index}`,
        shopId,
        productId: "product-1",
        type: "REVIEW_SAMPLE_APPLICATION",
        sampleReviewIntent: { decision: "APPROVE" },
      })),
    } as unknown as GQL.ActionProposal;
    const items = proposalSkuStockItems(proposalSampleReviewRows(bundle));
    expect(items.map(({ skuId, quantity }) => ({ skuId, quantity }))).toEqual([
      { skuId: "sku-1", quantity: 7 },
      { skuId: "sku-2", quantity: 0 },
      { skuId: "sku-3", quantity: null },
      { skuId: "sku-1", quantity: 7 },
      { skuId: "sku-2", quantity: 0 },
      { skuId: "sku-3", quantity: null },
    ]);
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
    expect(items.map((item) => item.label)).toEqual([
      "ROPE-GOLD-18",
      "Gold rope necklace",
      "Gold rope necklace",
      "ROPE-GOLD-18",
      "Gold rope necklace",
      "Gold rope necklace",
    ]);
  });

  it("does not display product stock as SKU stock when SKU details are missing", () => {
    const legacy = {
      ...proposal("missing-skus", "PENDING", "REVIEW_SAMPLE_APPLICATION"),
      productId: "product-1",
      productSummary: { productId: "product-1", totalAvailableQuantity: 68 },
      sampleReviewIntent: { decision: "APPROVE" },
    } as unknown as GQL.ActionProposal;
    expect(proposalSkuStockItems(proposalSampleReviewRows(legacy))).toEqual([
      expect.objectContaining({ skuId: null, quantity: null }),
    ]);
    expect(proposalSkuStockItems([])).toEqual([]);
    expect(proposalSkuStockItems(proposalSampleReviewRows(legacy))[0]?.label).toBeNull();
  });

  it("falls back to the singular product summary when no per-product summary matches", () => {
    const legacy = {
      ...proposal("proposal-legacy-summary", "PENDING", "REVIEW_SAMPLE_APPLICATION"),
      productId: "product-1",
      productSummary: { productId: "product-1", title: "Only rope", totalAvailableQuantity: 0 },
      sampleReviewIntent: {
        sampleApplicationRecordId: "sample-1",
        platformApplicationId: "platform-1",
        decision: "APPROVE",
      },
    } as unknown as GQL.ActionProposal;

    expect(proposalSampleReviewRows(legacy)[0]).toMatchObject({
      productId: "product-1",
      productTitle: "Only rope",
      productTotalAvailableQuantity: 0,
    });
    expect(proposalSampleReviewRows(legacy)[0]?.productSummary?.productId).toBe("product-1");
  });

  it("uses an existing Seller SKU when a Sample product title is unavailable", () => {
    const sampleProposal = {
      ...proposal("proposal-seller-sku", "PENDING", "REVIEW_SAMPLE_APPLICATION"),
      productId: "product-1",
      productSummary: {
        productId: "product-1",
        skus: [{ skuId: "sku-1", sellerSku: "SELLER-ROPE-01" }],
      },
      sampleReviewIntent: {
        sampleApplicationRecordId: "sample-1",
        platformApplicationId: "platform-1",
        decision: "REJECT",
        rejectReason: "OUT_OF_STOCK",
      },
    } as unknown as GQL.ActionProposal;

    expect(proposalSampleReviewRows(sampleProposal)[0]).toMatchObject({
      productTitle: null,
      productSellerSku: "SELLER-ROPE-01",
      rejectReason: "OUT_OF_STOCK",
      rejectReasonExplanation: null,
    });
  });

  it("formats expected sales to two decimal places", () => {
    expect(formatExpectedSalesUnits(2.2502386227488933)).toBe("2.25");
    expect(formatExpectedSalesUnits(0.2)).toBe("0.20");
  });

  it("does not attach an unrelated prediction to a Sample step", () => {
    const proposalWithoutMatchingPrediction = {
      ...proposal("proposal-no-match", "PENDING", "REVIEW_SAMPLE_APPLICATION"),
      predictionSnapshots: [
        {
          sourceCacheId: "prediction-other",
          status: "OK",
          predictionEvidence: evidenceFixture("EXPECTED_SALES_TRUSTED", {
            expectedSales: {
              status: "READY",
              value: { units: 9, reliability: "TRUSTED", reliabilityReasons: [] },
            },
          }),
          subject: { sampleApplicationRecordId: "sample-other" },
        },
        {
          sourceCacheId: "prediction-another",
          status: "OK",
          predictionEvidence: evidenceFixture("EXPECTED_SALES_TRUSTED", {
            expectedSales: {
              status: "READY",
              value: { units: 8, reliability: "TRUSTED", reliabilityReasons: [] },
            },
          }),
          subject: { sampleApplicationRecordId: "sample-another" },
        },
      ],
      steps: [
        {
          stepId: "step-target",
          shopId: "shop-1",
          type: "REVIEW_SAMPLE_APPLICATION",
          productId: "product-target",
          sampleApplicationRecordId: "sample-target",
          predictionCacheIds: ["prediction-target"],
          sampleReviewIntent: {
            sampleApplicationRecordId: "sample-target",
            platformApplicationId: "platform-target",
            decision: "APPROVE",
          },
        },
      ],
    } as unknown as GQL.ActionProposal;

    expect(
      proposalSampleReviewRows(proposalWithoutMatchingPrediction)[0]?.predictionSnapshot,
    ).toBeNull();
  });

  it("offers rejection only as the opposite decision for one pure Sample action", () => {
    const singleApprove = {
      ...proposal("proposal-single-approve", "PENDING", "REVIEW_SAMPLE_APPLICATION"),
      sampleReviewIntent: {
        sampleApplicationRecordId: "sample-1",
        platformApplicationId: "platform-1",
        decision: "APPROVE",
      },
      steps: [
        {
          stepId: "step-1",
          type: "REVIEW_SAMPLE_APPLICATION",
          sampleReviewIntent: {
            sampleApplicationRecordId: "sample-1",
            platformApplicationId: "platform-1",
            decision: "APPROVE",
          },
        },
      ],
    } as unknown as GQL.ActionProposal;
    const singleReject = {
      ...singleApprove,
      id: "proposal-single-reject",
      sampleReviewIntent: {
        ...singleApprove.sampleReviewIntent!,
        decision: "REJECT",
      },
      steps: [
        {
          ...singleApprove.steps[0]!,
          sampleReviewIntent: {
            ...singleApprove.steps[0]!.sampleReviewIntent!,
            decision: "REJECT",
          },
        },
      ],
    } as unknown as GQL.ActionProposal;

    expect(proposalSampleDecisionOverrideTarget(singleApprove)).toBe("REJECT");
    expect(proposalSampleDecisionOverrideTarget(singleReject)).toBe("APPROVE");
  });

  it("surfaces Soft Reject execution and allows single-sample overrides", () => {
    const softReject = {
      ...proposal("proposal-soft-reject", "PENDING", "REVIEW_SAMPLE_APPLICATION"),
      sampleReviewIntent: {
        sampleApplicationRecordId: "sample-1",
        platformApplicationId: "platform-1",
        decision: GQL.AffiliateSampleReviewDecision.Reject,
        executionMode: GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry,
        rejectReason: GQL.AffiliateSampleRejectReason.Other,
        rejectReasonExplanation: "Prefer a polite local decline.",
      },
      steps: [
        {
          stepId: "step-1",
          type: GQL.ActionProposalType.ReviewSampleApplication,
          sampleReviewIntent: {
            sampleApplicationRecordId: "sample-1",
            platformApplicationId: "platform-1",
            decision: GQL.AffiliateSampleReviewDecision.Reject,
            executionMode: GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry,
            rejectReason: GQL.AffiliateSampleRejectReason.Other,
            rejectReasonExplanation: "Prefer a polite local decline.",
          },
        },
      ],
    } as unknown as GQL.ActionProposal;

    expect(proposalSampleReviewRows(softReject)[0]?.executionMode).toBe(
      GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry,
    );
    expect(proposalSampleDecisionOverrideTarget(softReject)).toBe(
      GQL.AffiliateSampleReviewDecision.Approve,
    );
  });

  it("labels ignored and platform-rejected sample work separately in the pending table", () => {
    const review = (
      id: string,
      decision: GQL.AffiliateSampleReviewDecision,
      executionMode: GQL.AffiliateSampleReviewExecutionMode,
    ) =>
      ({
        ...proposal(id, "PENDING", "REVIEW_SAMPLE_APPLICATION"),
        sampleReviewIntent: {
          sampleApplicationRecordId: id,
          platformApplicationId: id,
          decision,
          executionMode,
        },
      }) as GQL.ActionProposal;
    const t = i18n.getFixedT("zh");

    expect(
      agentWorkTableActions(
        review(
          "ignored",
          GQL.AffiliateSampleReviewDecision.Reject,
          GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry,
        ),
        t,
      ).map((action) => action.label),
    ).toEqual(["忽略样品申请"]);
    expect(
      agentWorkTableActions(
        review(
          "rejected",
          GQL.AffiliateSampleReviewDecision.Reject,
          GQL.AffiliateSampleReviewExecutionMode.PlatformAction,
        ),
        t,
      ).map((action) => action.label),
    ).toEqual(["拒绝样品申请"]);
  });

  it("hides rejection for multi-Sample and mixed-action proposals", () => {
    const single = {
      ...proposal("proposal-single", "PENDING", "REVIEW_SAMPLE_APPLICATION"),
      sampleReviewIntent: {
        sampleApplicationRecordId: "sample-1",
        platformApplicationId: "platform-1",
        decision: "APPROVE",
      },
      steps: [
        {
          stepId: "step-1",
          type: "REVIEW_SAMPLE_APPLICATION",
          sampleReviewIntent: {
            sampleApplicationRecordId: "sample-1",
            platformApplicationId: "platform-1",
            decision: "APPROVE",
          },
        },
      ],
    } as unknown as GQL.ActionProposal;
    const multi = {
      ...single,
      steps: [single.steps[0], { ...single.steps[0], stepId: "step-2" }],
    } as GQL.ActionProposal;
    const mixed = {
      ...single,
      messageIntent: { parts: [{ kind: "TEXT", text: "hello" }] },
    } as unknown as GQL.ActionProposal;

    expect(proposalSampleDecisionOverrideTarget(multi)).toBeNull();
    expect(proposalSampleDecisionOverrideTarget(mixed)).toBeNull();
    expect(
      proposalSampleDecisionOverrideTarget(proposal("proposal-message", "PENDING", "SEND_MESSAGE")),
    ).toBeNull();
  });

  it("does not treat a Sample-trigger provenance product as part of a text-only reply", () => {
    const reply = {
      ...proposal("proposal-reply", "PENDING", "SEND_MESSAGE"),
      productId: "provenance-product",
      sampleApplicationRecordId: "sample-1",
      sampleApplicationRecord: { productId: "provenance-product" },
      productSummary: { productId: "provenance-product", title: "Historical product" },
      messageIntent: {
        parts: [{ kind: "TEXT", text: "Thanks!" }],
      },
    } as unknown as GQL.ActionProposal;

    expect(getProposalActionProductId(reply)).toBeNull();
  });

  it("shows product context only when the proposed action actually carries a product", () => {
    const productCardReply = {
      ...proposal("proposal-product-card", "PENDING", "SEND_MESSAGE"),
      productId: "provenance-product",
      messageIntent: {
        parts: [
          { kind: "TEXT", text: "Here is the product." },
          { kind: "PRODUCT_CARD", productId: "action-product" },
        ],
      },
    } as unknown as GQL.ActionProposal;

    expect(getProposalActionProductId(productCardReply)).toBe("action-product");
  });
});

describe("Affiliate canonical UI contract", () => {
  it("converts operator-friendly commissions and identifier lists into API-safe values", () => {
    expect(affiliateCommissionPercentToBps("25")).toBe(2500);
    expect(affiliateCommissionPercentToBps("12.5")).toBe(1250);
    expect(() => affiliateCommissionPercentToBps("0.5")).toThrow(/1% and 80%/);
    expect(() => affiliateCommissionPercentToBps("81")).toThrow(/1% and 80%/);
    expect(affiliateDelimitedIdentifiers("creator-1, creator-2\ncreator-1")).toEqual([
      "creator-1",
      "creator-2",
    ]);
  });

  it("shows both Target standard and Shop Ads commissions in list and detail reads", () => {
    expect(affiliateCommissionPercentRange(["12", "5", "12"])).toContain("5%");
    expect(affiliateCommissionPercentRange(["12", "5", "12"])).toContain("12%");
    expect(affiliateCommissionPercentRange([])).toBe("—");
    expect(affiliateCommissionPercentRange([""])).toBe("—");

    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const queries = readFileSync(resolve(process.cwd(), "src/api/shops-queries.ts"), "utf8");
    expect(page).toContain("targetAdsCommissionRates");
    expect(page).toContain("affiliate-platform-product-commission-snapshot");
    expect(queries).toContain("shopAdsCommissionRate");
  });

  it("renders create, settings, edit, and stop controls for platform collaborations", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );

    expect(page).toContain("AffiliateCollaborationCreateModal");
    expect(page).toContain("AffiliateOpenCollaborationSettingsModal");
    expect(page).toContain("AffiliateOpenCollaborationEditor");
    expect(page).toContain("AffiliateTargetCollaborationEditor");
    expect(page).toContain("REMOVE_AFFILIATE_OPEN_COLLABORATION_MUTATION");
    expect(page).toContain("REMOVE_AFFILIATE_TARGET_COLLABORATION_MUTATION");
  });

  it("does not reintroduce CollaborationRecord compatibility identifiers", () => {
    const sources = [
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      resolve(process.cwd(), "src/api/shops-queries.ts"),
      resolve(process.cwd(), "../../packages/core/src/models/Affiliate.ts"),
    ].map((path) => readFileSync(path, "utf8"));

    for (const source of sources) {
      expect(source).not.toMatch(/collaborationRecord/i);
    }
  });

  it("opens platform collaborations in one untabbed detail modal backed by the real detail query", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const queries = readFileSync(resolve(process.cwd(), "src/api/shops-queries.ts"), "utf8");
    const styles = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/components/AffiliateUi.css"),
      "utf8",
    );

    expect(page).toMatch(
      /useState<HistoryTypeFilter>\(\s*GQL\.AffiliateCollaborationType\.Open,?\s*\)/u,
    );
    expect(page).toContain("AffiliateCollaborationDetailModal");
    expect(page).toContain('className="affiliate-platform-collaboration-detail-modal"');
    expect(page).toContain("affiliate-platform-collaboration-workspace");
    expect(page).toContain("affiliate-platform-collaboration-primary-panel");
    expect(page).toContain("affiliate-platform-collaboration-context-panel");
    expect(page).toContain("affiliate-platform-collaboration-empty-row");
    expect(page).toContain("<TkSideDrawer");
    expect(page).not.toMatch(
      /affiliate-platform-collaboration-header-actions[\s\S]{0,700}className="modal-close"/u,
    );
    expect(page).not.toContain("affiliate-platform-collaboration-detail-sections");
    expect(page).not.toContain("affiliate-platform-collaboration-tabs");
    expect(page).not.toContain('className="affiliate-platform-collaboration-history"');
    expect(page).not.toContain("affiliate-platform-collaboration-detail-page");
    expect(page).not.toContain("collaborationOperations.detailsSummary");
    expect(page).toContain('allowDetailOpen={variant !== "listing"}');
    expect(styles).toMatch(
      /\.affiliate-platform-collaboration-detail-modal\s*\{[^}]*height:\s*auto;/su,
    );
    expect(styles).toContain("grid-template-columns: minmax(0, 1.55fr) minmax(290px, 0.85fr)");
    expect(queries).toContain("query AffiliateCollaborationDetail");
    expect(queries).toContain("shopActivitySummaries");
  });

  it("paginates Creators from hasMore without requesting an exact total", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );

    expect(page).toContain("hasMoreCreators");
    expect(page).not.toContain("stableCreatorTotalCount");
    expect(page).toContain("if (!creatorPageResult) return;");
  });

  it("shows natural AI Team ownership without offering an unassign action", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const queries = readFileSync(resolve(process.cwd(), "src/api/shops-queries.ts"), "utf8");

    expect(page).toContain('placeholder={t("ecommerce.affiliateTeam.aiTeam")}');
    expect(page).not.toContain("__AI_TEAM__");
    expect(page).not.toContain("unassignAffiliateBusinessDeveloper");
    expect(queries).not.toContain("unassignAffiliateBusinessDeveloper");
  });

  it("places pending escalations immediately after pending Agent review", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );

    const tabs = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/affiliate-workbench-tabs.ts"),
      "utf8",
    );

    expect(page).toContain("<AgentWorkFilterBar");
    expect(tabs).toContain('{ id: "PENDING_AGENT", labelKey: "pendingAgent" }');
    expect(tabs).toContain('{ id: "ESCALATIONS", labelKey: "pendingEscalations"');
    expect(tabs).toContain('{ id: "ALL_AGENT", labelKey: "allAgent" }');
    expect(tabs).toContain('{ id: "SAMPLES", labelKey: "samples"');
    expect(tabs).toContain('{ id: "MESSAGES", labelKey: "messages"');
    expect(page).toContain("<TkTabs");
    expect(page).toContain("onChange={(value) => setWorkbenchTab(value as AffiliateWorkbenchTab)}");
    expect(tabs.indexOf('{ id: "PENDING_AGENT"')).toBeLessThan(tabs.indexOf('{ id: "ESCALATIONS"'));
    expect(tabs.indexOf('{ id: "ESCALATIONS"')).toBeLessThan(tabs.indexOf('{ id: "ALL_AGENT"'));
    expect(page).toContain('{workbenchTab === "SAMPLES" || workbenchTab === "MESSAGES" ? (');
    expect(page).toMatch(/workbenchTab === "ESCALATIONS" \? \(\s*<AffiliateEscalationQueue/);
    expect(page).not.toContain('role="switch"');
    expect(page).not.toContain("AGENT_WORKSPACE_VIEWS.map");
    expect(page).not.toContain("ecommerce.affiliateWorkspace.approvalQueueTitle");
    expect(page).not.toContain("ecommerce.affiliateWorkspace.approvalQueueHint");
    expect(page).toContain("selectedBusinessDeveloperId");
    expect(page).toContain("<AffiliateBusinessDeveloperSelect");
    expect(page).toContain("AFFILIATE_ESCALATION_PAGE_SIZE = 25");
    expect(page).toContain("offset: escalationOffset");
    expect(page).toContain("onPageChange={setEscalationOffset}");
    expect(page).toContain("onPageChange={(page) => onPageChange((page - 1) * pageSize)}");
  });

  it("renders pending escalations with the shared interactive table contract", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const queue = page.slice(
      page.indexOf("function AffiliateEscalationQueue"),
      page.indexOf("function AffiliateEscalationDetailModal"),
    );

    expect(queue).toContain('<TkTableFrame compact variant="embedded"');
    expect(queue).toContain('className="affiliate-escalation-table"');
    expect(queue).toContain("<TkInteractiveTableRow");
    expect(queue).toContain("onActivate={() => onOpen(item)}");
    expect(queue).toContain("<TkBadge");
    expect(queue).toContain("<TkPagination");
    expect(queue).not.toContain('role="table"');
    expect(queue).not.toContain('className="btn btn-secondary"');
    expect(queue).not.toContain("affiliate-workbench-entity-row");
    expect(queue).not.toContain("affiliate-workbench-entity-section");
  });

  it("previews the latest escalation agenda item as a translated required action", () => {
    const snapshot = parseAffiliateEscalationSnapshot(
      JSON.stringify({
        agendaItems: [
          {
            key: "agenda-sample",
            requiredAction: GQL.AffiliateRelationshipRequiredAction.ReviewSampleApplication,
            updatedAt: "2026-09-12T08:00:00.000Z",
          },
          {
            key: "agenda-message",
            requiredAction: GQL.AffiliateRelationshipRequiredAction.HandleCreatorMessage,
            updatedAt: "2026-09-13T08:00:00.000Z",
          },
        ],
      }),
    );
    expect(snapshot.latestRequiredAction).toBe(
      GQL.AffiliateRelationshipRequiredAction.HandleCreatorMessage,
    );
    expect(
      parseAffiliateEscalationSnapshot(JSON.stringify({ agendaItems: [{ key: "agenda-1" }] }))
        .latestRequiredAction,
    ).toBe("");

    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const queue = page.slice(
      page.indexOf("function AffiliateEscalationQueue"),
      page.indexOf("function AffiliateEscalationDetailModal"),
    );
    expect(queue).toMatch(
      /affiliateWorkspaceEnumLabel\(\s*t,\s*"requiredActions",\s*snapshot\.latestRequiredAction,?\s*\)/,
    );
    expect(queue).not.toMatch(/\{snapshot\.latestRequiredAction \|\|/);
  });

  it("uses a dense Agent work table as the workspace entry point", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );

    expect(page).toContain("<AgentWorkBundleTable");
    expect(page).toContain('className="affiliate-agent-work-table"');
    expect(page).toContain("ecommerce.affiliateWorkspace.agentWorkTable.shop");
    expect(page).toContain("ecommerce.affiliateWorkspace.agentWorkTable.type");
    expect(page).toContain("ecommerce.affiliateWorkspace.agentWorkTable.work");
    expect(page).not.toContain("affiliate-proposal-timeline-entry");
    expect(page).not.toContain("affiliate-proposal-timeline-marker");

    const table = page.slice(
      page.indexOf("function AgentWorkBundleTable"),
      page.indexOf("function AgentWorkBundleDetailModal"),
    );
    expect(table).toContain("formatProposalTableTime(proposal.createdAt)");
    expect(table).toContain("formatProposalTableDate(proposal.createdAt)");
    expect(table).toContain("affiliate-agent-work-table-creator-button");
    expect(table).toContain("<TkPersonCell");
    expect(table).toContain("proposal.creatorProfile.username");
    expect(table).toContain('<th scope="col" className="tk-v1-table-cell-numeric">');
    expect(table).not.toContain("affiliate-agent-work-table-creator-metrics");
    expect(table).toContain("proposal.creatorFollowerCount");
    expect(table).toContain("proposal.creatorAverageVideoViews");
    expect(table).toContain("proposal.creatorEngagementRate");
    expect(table).toContain("proposal.creatorShoppableVideoCount");
    expect(table).toContain("AGENT_WORK_TYPE_BADGE_TONE[proposal.type]");
    expect(table).toContain("agentWorkTableActions(proposal, t)");
    expect(table).toContain("AGENT_WORK_ACTION_BADGE_TONE[action.tone]");
    expect(page).toContain("sampleRows.length === 0 && proposalHasMessageIntent(proposal)");
    expect(table).not.toContain("proposal.operatorSummary");
    expect(table).not.toContain("AffiliateProposalStock");
    expect(table).not.toContain("affiliate-agent-work-col-stock");
    expect(table).not.toContain("stockSummary");
  });

  it("keeps decisions inside one shared detail modal and hides customer-facing versions", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );

    expect(page).toContain("<AgentWorkBundleDetailModal");
    expect(page).toContain("<AffiliateDetailModal");
    expect(page).toContain('className="affiliate-agent-work-detail-modal"');
    // Deciding is offered for a pending proposal, and only to a staff login holding OPERATE (ADR-113).
    expect(page).toContain("const canDecide = isPending && access.canOperate;");
    expect(page).toContain("allowDecisionActions={canDecide}");
    expect(page).toContain("onApprove={canDecide ? onApprove : undefined}");
    expect(page).toContain("showRevisionHistory={false}");
  });

  it("hides the internal performance source shop from Creator profiles", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const profile = page.slice(
      page.indexOf("function CreatorProfilePanel"),
      page.indexOf("function latestCreatorPerformance"),
    );

    expect(profile).toContain("creatorDetail.marketplacePerformance");
    expect(profile).toContain("creatorDetail.lastUpdated");
    expect(profile).not.toContain("creatorDetail.sourceShop");
    expect(profile).not.toContain("performance?.sourceShopId");
    expect(profile).not.toContain("payload?.refreshShopId");
  });

  it("reuses the actionable pending proposal card inside Creator details", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const creatorModal = page.slice(
      page.indexOf("export function CreatorRelationshipDetailModal"),
      page.indexOf("function CreatorProfilePanel"),
    );

    expect(creatorModal).toContain("async function decideRelationshipProposal");
    expect(creatorModal).toContain("proposalProjectionSnapshot(affiliateWorkspace, proposal.id)");
    expect(creatorModal).not.toContain("optimisticallyDecidedProposalIds");
    expect(creatorModal).toContain("<AgentWorkBundleCard");
    expect(creatorModal).toContain("allowDecisionActions");
    expect(creatorModal).toContain("onApprove={(item) =>");
    expect(creatorModal).toContain("onReject={(item, override) =>");
    expect(creatorModal).toContain("onRequestRevision={(item, revisionNote) =>");
    expect(creatorModal).toContain("decideRelationshipActionProposal");
    expect(page).toContain("onDecideProposal={async (proposal, status, note, override) =>");
    expect(page).toContain("setWorkbenchEntityRefreshRevision((revision) => revision + 1)");
  });

  it("opens Creator details from the work-detail avatar without a redundant workspace button", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const detailModal = page.slice(
      page.indexOf("function AgentWorkBundleDetailModal"),
      page.indexOf("function AgentWorkReviewContext"),
    );
    const card = page.slice(
      page.indexOf("function AgentWorkBundleCard"),
      page.indexOf("function AgentWorkRevisionHistory"),
    );

    expect(detailModal).toContain("onOpenCreator={onOpenCreator}");
    expect(detailModal).not.toContain("agentWorkDetail.openRelationship");
    expect(card).toContain("onOpen={openCreator}");
    expect(page).toContain('className="tk-v1-avatar-button affiliate-creator-avatar-button"');
    const openCreatorDetailStart = page.indexOf("function openCreatorDetail");
    const openCreatorDetail = page.slice(
      openCreatorDetailStart,
      page.indexOf("if (authChecking)", openCreatorDetailStart),
    );
    expect(openCreatorDetail).toContain("setSelectedRelationship(detail)");
    expect(openCreatorDetail).not.toContain("setSelectedAgentWorkBundle(null)");
    expect(page).toContain("covered={Boolean(selectedRelationship)}");
    expect(detailModal).toContain("if (covered) return");
  });

  it("organizes Creator relationship context and keeps proposal history collapsed by default", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const styles = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/components/AffiliateUi.css"),
      "utf8",
    );
    const chinese = readFileSync(resolve(process.cwd(), "src/i18n/zh.ts"), "utf8");

    expect(page).toContain('"overview" | "contacts" | "management"');
    expect(page).toContain("const [proposalHistoryOpen, setProposalHistoryOpen] = useState(false)");
    expect(page).toContain("open={proposalHistoryOpen}");
    expect(page).toContain("count={historicalProposals.length}");
    expect(page).toContain("historicalProposals.length");
    expect(page).toContain('t("auth.email")');
    expect(page).not.toContain("<span>Email</span>");
    expect(page).toContain("asideTabs={");
    expect(styles).not.toContain(".affiliate-relationship-proposal-history-toggle");
    expect(chinese).toContain('relationshipInformation: "达人关系信息"');
    expect(chinese).toContain('relationshipContacts: "达人联系方式"');
  });

  it("keeps relationship context pinned across Creator tabs and tolerates embedded collaboration data", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const styles = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/components/AffiliateUi.css"),
      "utf8",
    );
    const queries = readFileSync(resolve(process.cwd(), "src/api/shops-queries.ts"), "utf8");
    const creatorModal = page.slice(
      page.indexOf("export function CreatorRelationshipDetailModal"),
      page.indexOf("function CreatorProfilePanel"),
    );
    const collaborationCard = page.slice(
      page.indexOf("export function AffiliateCollaborationCard"),
      page.indexOf("type AffiliateCollaborationDetailQueryData"),
    );
    const relationshipCollaborationQuery = queries.slice(
      queries.indexOf("export const AFFILIATE_RELATIONSHIP_PLATFORM_COLLABORATIONS_QUERY"),
      queries.indexOf("export const AFFILIATE_PRODUCT_SUMMARIES_QUERY"),
    );

    expect(creatorModal).toContain("<TkTabs");
    expect(creatorModal).toContain("setActiveTab(nextTab);");
    expect(creatorModal).toContain(
      'activeTab === "conversation" ? "affiliate-conversation-tab-panel"',
    );
    expect(styles).toContain(
      ".affiliate-relationship-work-modal .affiliate-conversation-tab-panel",
    );
    expect(creatorModal).not.toContain('setContextInspectorOpen(tab.id === "overview")');
    expect(creatorModal).not.toMatch(
      /setActiveTab\("profile"\);\s*setContextInspectorOpen\(false\)/,
    );
    expect(creatorModal).toContain('window.matchMedia("(min-width: 1081px)").matches');
    expect(creatorModal).toContain("affiliate-relationship-inspector-mobile-toggle");
    expect(creatorModal).toContain("<TkModalPanes");
    expect(creatorModal).toContain("asideTabs={");
    expect(creatorModal).toContain("asideOpen={contextInspectorOpen}");
    expect(creatorModal).toContain("scrollRef={tabPanelRef}");
    expect(creatorModal).not.toContain("<AffiliateContextInspector");
    expect(styles).toContain(".affiliate-relationship-inspector-mobile-toggle");
    expect(collaborationCard).toContain("const products = collaboration.products ?? []");
    expect(collaborationCard).toContain("const productIds = collaboration.productIds ?? []");
    expect(collaborationCard).not.toContain("collaboration.products.filter");
    expect(relationshipCollaborationQuery).toContain("products {");
    expect(relationshipCollaborationQuery).toContain("shopAdsCommissionRate");
  });

  it("localizes relationship agenda owners, actions, reasons, and source types", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const chinese = readFileSync(resolve(process.cwd(), "src/i18n/zh.ts"), "utf8");
    const creatorModal = page.slice(
      page.indexOf("export function CreatorRelationshipDetailModal"),
      page.indexOf("function CreatorProfilePanel"),
    );
    const agendaCard = page.slice(
      page.indexOf("function RelationshipAgendaCard"),
      page.indexOf("function SampleApplicationFact"),
    );
    const agendaSurface = `${creatorModal}\n${agendaCard}`;

    expect(agendaSurface).toContain('affiliateWorkspaceEnumLabel(t, "agendaOwners", agenda.owner)');
    expect(agendaSurface).toMatch(
      /affiliateWorkspaceEnumLabel\(\s*t,\s*"requiredActions",\s*agenda\.requiredAction/,
    );
    expect(agendaSurface).toMatch(
      /affiliateWorkspaceEnumLabel\(\s*t,\s*"agendaSourceTypes",\s*agenda\.sourceType/,
    );
    expect(agendaSurface).toContain('affiliateWorkspaceEnumLabel(t, "processReasons", reason)');
    expect(agendaSurface).not.toContain("formatAffiliateEnumLabel(agenda.owner)");
    expect(agendaSurface).not.toContain("formatAffiliateEnumLabel(agenda.sourceType)");
    expect(chinese).toContain('EXTERNAL: "外部"');
    expect(chinese).toContain('WAIT_PLATFORM_UPDATE: "等待平台更新"');
    expect(chinese).toContain('SAMPLE_APPLICATION: "样品申请"');
  });

  it("hydrates an incomplete current Sample work card only after disclosure", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const queries = readFileSync(resolve(process.cwd(), "src/api/shops-queries.ts"), "utf8");
    const styles = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/components/AffiliateUi.css"),
      "utf8",
    );
    const agendaCard = page.slice(
      page.indexOf("function RelationshipAgendaCard"),
      page.indexOf("function SampleApplicationFact"),
    );

    expect(agendaCard).toContain("useLazyQuery");
    expect(agendaCard).toContain("!detailsOpen");
    expect(agendaCard).toContain("hasSampleEntity");
    expect(agendaCard).toContain("sampleState.called");
    expect(agendaCard).toContain("AFFILIATE_SAMPLE_APPLICATION_STATE_QUERY");
    expect(agendaCard).toContain("<SampleApplicationSummaryCard");
    expect(agendaCard).toContain("allowProductLoad");
    expect(queries).toContain("query AffiliateSampleApplicationState");
    expect(styles).toContain(
      ".affiliate-relationship-work-modal .affiliate-relationship-work-side-facts",
    );
    expect(styles).toContain("grid-template-columns: repeat(2, minmax(0, 1fr))");
  });

  it("uses dense shared entity layouts across Creator detail tabs", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const styles = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/components/AffiliateUi.css"),
      "utf8",
    );
    const chinese = readFileSync(resolve(process.cwd(), "src/i18n/zh.ts"), "utf8");

    expect(page).toContain("affiliate-relationship-sample-list");
    expect(page).toContain("affiliate-relationship-platform-list");
    expect(page).toContain('variant="listing"');
    expect(page).toContain("affiliate-creator-profile-dashboard");
    expect(page).toContain("<TkLaneRow");
    expect(page).toContain("lane={entry.lane}");
    expect(styles).toContain("grid-template-columns: repeat(2, minmax(0, 1fr))");
    expect(styles).not.toContain("affiliate-timeline-row");
    expect(chinese).toContain('RELATIONSHIP_BD_ASSIGNED: "分配达人关系负责人"');
    expect(chinese).toContain(
      'SAMPLE_APPLICATION_TERMINAL_STATE_FIRST_OBSERVED: "首次发现样品申请已结束"',
    );
  });

  it("uses the server decision and reconciles errors instead of restoring a captured Pending row", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const decideProposal = page.slice(
      page.indexOf("async function decideProposal"),
      page.indexOf("async function refetchActive"),
    );
    const mutationIndex = decideProposal.indexOf("await decideActionProposal");

    expect(
      decideProposal.indexOf("entityStore.affiliateWorkspace.upsertAffiliateActionProposal(updatedProposal)"),
    ).toBeGreaterThan(mutationIndex);
    expect(decideProposal).not.toContain("optimisticApplied");
    expect(decideProposal).not.toContain("items: applyAffiliateProposalChange(current.items, proposal, decisionFilters)");
    expect(decideProposal).toContain("affiliateProposalDecisionApplied(status, updatedProposal.status)");
    expect(decideProposal).toContain("const reconciled = await Promise.allSettled");
    expect(decideProposal).toContain("createdAtGe: proposal.createdAt");
    expect(decideProposal).toMatch(/\.find\(\s*\(item\) => item.id === proposal.id/);
    expect(decideProposal).toContain("return false");
  });

  it("anchors review context to the Agent run and shows prior relationship work", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const detailModal = page.slice(
      page.indexOf("function AgentWorkBundleDetailModal"),
      page.indexOf("function AgentWorkBundleCard"),
    );

    expect(detailModal).toContain("proposal.sourceWorkBoundary?.versionAt ?? proposal.createdAt");
    expect(detailModal).toContain("AFFILIATE_CREATOR_RELATIONSHIP_DETAIL_QUERY");
    expect(detailModal).toContain("AFFILIATE_RELATIONSHIP_TIMELINE_QUERY");
    expect(detailModal).toContain("AFFILIATE_ACTION_PROPOSALS_QUERY");
    expect(detailModal).toContain("endAt: contextEndAt");
    expect(detailModal).toContain("item.relatedIds.actionProposalId !== proposal.id");
    expect(detailModal).toContain("previousAgentWork");
    expect(detailModal).toContain("<AgentWorkReviewContext");
    expect(detailModal.indexOf("<AgentWorkReviewContext")).toBeLessThan(
      detailModal.indexOf("affiliate-agent-work-detail-main"),
    );
    expect(detailModal).toContain(
      "ecommerce.affiliateWorkspace.triggerKinds.${source.triggerKind}",
    );
    expect(detailModal.indexOf("agentWorkDetail.recentContext")).toBeLessThan(
      detailModal.indexOf("agentWorkDetail.previousAgentWork"),
    );
  });

  it("shows message copy alongside Sample decisions for mixed work", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );
    const card = page.slice(
      page.indexOf("function AgentWorkBundleCard"),
      page.indexOf("function AgentWorkRevisionHistory"),
    );

    expect(card).toContain("sampleReviewRows.length > 0 && proposalHasMessageIntent(proposal)");
    expect(card).toContain("agentWorkDetail.bundledMessage");
    expect(card).toContain("messagePreview");
    expect(card).toContain("messageContentCleared");
  });

  it("lets staff decide a policy-gated no-action proposal", () => {
    const page = readFileSync(
      resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
      "utf8",
    );

    // A NO_ACTION_NEEDED proposal can now be held PENDING by approval policy, so
    // the review card must not exclude it from the decision actions.
    expect(page).not.toContain("proposal.type !== GQL.ActionProposalType.NoActionNeeded");
    expect(page).toContain("ecommerce.affiliateWorkspace.noActionDecision.confirm");
    expect(page).toContain(
      "ecommerce.affiliateWorkspace.proposalExecutionDescriptions.NO_ACTION_NEEDED_PENDING",
    );
  });
});

describe("Expected Sales model-stage presentation", () => {
  const entry = (
    family: "EXPECTED_SALES" | "HUMAN_DECISION",
    status: "READY" | "FALLBACK" | "UNAVAILABLE",
    evaluationSummary?: Record<string, unknown> | null,
  ) => ({
    modelFamily: family,
    modelStage: "UNIFIED",
    status,
    featureTemporalBasis: "BEST_AVAILABLE",
    requestedTenantScope: "SHOP",
    requestedTenantId: "shop-1",
    effectiveTenantScope: status === "FALLBACK" ? "REGION" : "SHOP",
    effectiveTenantId: status === "FALLBACK" ? "user-1::region::US" : "shop-1",
    modelVersionKey: `${family}:UNIFIED:active`,
    contractHash: "a".repeat(64),
    contractStatus: status === "UNAVAILABLE" ? "UNAVAILABLE" : "MATCH",
    evaluationSummary: evaluationSummary as never,
  });

  it("marks the unified best-available artifact as current", () => {
    const availability = [entry("EXPECTED_SALES", "READY")];

    expect(
      affiliateModelStagePresentation(availability, "EXPECTED_SALES", "UNIFIED").statusKey,
    ).toBe("bestAvailableCurrentReview");
  });

  it("treats same-user scope fallback as the current unified artifact", () => {
    const availability = [entry("EXPECTED_SALES", "FALLBACK")];

    expect(
      affiliateModelStagePresentation(availability, "EXPECTED_SALES", "UNIFIED").statusKey,
    ).toBe("bestAvailableCurrentReview");
  });

  it("shows data accumulation when the unified family is unavailable", () => {
    const availability = [entry("EXPECTED_SALES", "UNAVAILABLE")];

    expect(
      affiliateModelStagePresentation(availability, "EXPECTED_SALES", "UNIFIED").statusKey,
    ).toBe("modelDataAccumulating");
  });

  it("derives exact, fallback, and unavailable states from live availability", () => {
    expect(
      affiliateExpectedSalesModelAvailabilityState([entry("EXPECTED_SALES", "READY")]),
    ).toMatchObject({ status: "ready", effectiveTenantScope: "SHOP" });
    expect(
      affiliateExpectedSalesModelAvailabilityState([entry("EXPECTED_SALES", "FALLBACK")]),
    ).toMatchObject({ status: "fallback", effectiveTenantScope: "REGION" });
    expect(
      affiliateExpectedSalesModelAvailabilityState([entry("EXPECTED_SALES", "UNAVAILABLE")]),
    ).toMatchObject({ status: "unavailable" });
    expect(
      affiliateExpectedSalesModelAvailabilityState([
        {
          ...entry("EXPECTED_SALES", "READY"),
          contractStatus: "MISMATCH",
        },
      ]),
    ).toMatchObject({ status: "unavailable" });
    expect(affiliateExpectedSalesModelAvailabilityState([])).toMatchObject({
      status: "unavailable",
    });
  });

  it("shows a seller-safe comparison without internal model identity fields", () => {
    const sellerSafeEvaluation = {
      comparisonAvailable: true,
      historicalApplicationCount: 18_065,
      historicalSelectedCount: 558,
      modelSelectedCount: 558,
      selectionDifferenceCount: 490,
      historicalExpectedUnits: 93.45,
      modelExpectedUnits: 214.82,
      expectedSalesLiftRatio: 2.2987,
      outperformanceProbability: 0.955,
      dataFoundationLevel: "MODERATE",
      expectedSalesLiftRatioPrimaryRangeLevel: 0.8,
      expectedSalesLiftRatioPrimaryRangeLowerBound: 1.067,
      expectedSalesLiftRatioPrimaryRangeUpperBound: 1.594,
      sameBudgetComparison: {
        historicalApprovalRate: 0.153,
        historicalActualObservedCount: 376,
        modelSelectedHistoricalRejectedCount: 490,
        modelRejectedHistoricalSelectedCount: 490,
        historicalActualUnitsHistogram: [{ key: "0", label: "0", count: 307 }],
        historicalExpectedUnitsHistogram: [{ key: "0", label: "0", count: 489 }],
        modelExpectedUnitsHistogram: [{ key: "0", label: "0", count: 492 }],
      },
      sameThresholdComparison: {
        minimumExpectedSalesUnits: 0.3,
        historicalQualifiedCount: 68,
        modelQualifiedCount: 558,
        modelQualifiedHistoricalRejectedCount: 490,
        belowThresholdCount: 3_089,
        qualifiedCreatorLiftRatio: 8.2059,
        historicalExpectedUnitsHistogram: [{ key: "0", label: "0", count: 66 }],
        modelExpectedUnitsHistogram: [{ key: "0", label: "0", count: 508 }],
        belowThresholdModelExpectedUnitsHistogram: [{ key: "0", label: "0", count: 3_089 }],
      },
    };
    const availability = [entry("EXPECTED_SALES", "READY", sellerSafeEvaluation)];

    expect(
      affiliateModelStagePresentation(availability, "EXPECTED_SALES", "UNIFIED").evaluationSummary,
    ).toBe(sellerSafeEvaluation);

    expect(affiliateSellerSafeMetrics(sellerSafeEvaluation as never)).toEqual({
      outperformanceProbability: 0.955,
      dataFoundationLevel: "MODERATE",
      primaryRangeLevel: 0.8,
      primaryRangeLowerBound: 1.067,
      primaryRangeUpperBound: 1.594,
    });
  });

  it("does not expose a comparison when the parent contract does not match", () => {
    const availability = [
      {
        ...entry("EXPECTED_SALES", "READY", { comparisonAvailable: true }),
        contractStatus: "MISMATCH",
      },
    ];

    const presentation = affiliateModelStagePresentation(availability, "EXPECTED_SALES", "UNIFIED");

    expect(presentation.ready).toBe(false);
    expect(presentation.evaluationSummary).toBeNull();
  });

  it("never uses Human Decision comparison availability for Expected Sales", () => {
    const humanEvaluation = { comparisonAvailable: false };
    const expectedEvaluation = {
      comparisonAvailable: true,
      historicalApplicationCount: 18_065,
    };
    const availability = [
      entry("HUMAN_DECISION", "READY", humanEvaluation),
      entry("EXPECTED_SALES", "READY", expectedEvaluation),
    ];

    expect(
      affiliateModelStagePresentation(availability, "EXPECTED_SALES", "UNIFIED").evaluationSummary,
    ).toBe(expectedEvaluation);
    expect(
      affiliateModelStagePresentation(availability, "HUMAN_DECISION", "UNIFIED").evaluationSummary,
    ).toBeNull();
  });

  it("retains requested/effective scope fallback independently of evaluation", () => {
    const availability = [entry("HUMAN_DECISION", "FALLBACK")];
    const presentation = affiliateModelStagePresentation(availability, "HUMAN_DECISION", "UNIFIED");

    expect(presentation.entry).toMatchObject({
      requestedTenantScope: "SHOP",
      requestedTenantId: "shop-1",
      effectiveTenantScope: "REGION",
      effectiveTenantId: "user-1::region::US",
    });
  });
});

describe("SEND_MESSAGE proposal message box", () => {
  const sendMessageProposal = (
    status: GQL.ActionProposalStatus,
    overrides: Partial<GQL.ActionProposal> = {},
  ): GQL.ActionProposal =>
    ({
      id: "proposal-message",
      status,
      type: GQL.ActionProposalType.SendMessage,
      focusShopId: "shop-1",
      steps: [],
      creatorRelationship: null,
      messageIntent: {
        creatorId: "creator-1",
        preferredChannel: GQL.AffiliateMessageChannel.PlatformChat,
        parts: [
          {
            kind: GQL.AffiliateMessagePartKind.Text,
            textHash: "hash",
            textLength: 501,
          },
        ],
      },
      ...overrides,
    }) as unknown as GQL.ActionProposal;

  it("shows the review draft while the proposal is still open", () => {
    const proposal = sendMessageProposal(GQL.ActionProposalStatus.Pending, {
      messageIntent: {
        creatorId: "creator-1",
        parts: [
          {
            kind: GQL.AffiliateMessagePartKind.Text,
            text: "  Hi there, are you interested?  ",
            textLength: 32,
          },
        ],
      },
    } as unknown as Partial<GQL.ActionProposal>);

    expect(resolveProposalMessageDisplay(proposal)).toEqual({
      text: "Hi there, are you interested?",
      contentCleared: false,
    });
  });

  it("reads a message step from a mixed Sample review proposal", () => {
    const proposal = sendMessageProposal(GQL.ActionProposalStatus.Pending, {
      type: GQL.ActionProposalType.ReviewSampleApplication,
      messageIntent: null,
      steps: [
        {
          stepId: "review-sample",
          type: GQL.ActionProposalType.ReviewSampleApplication,
          sampleReviewIntent: {
            sampleApplicationRecordId: "sample-1",
            platformApplicationId: "application-1",
            decision: GQL.AffiliateSampleReviewDecision.Approve,
          },
        },
        {
          stepId: "reply-to-creator",
          type: GQL.ActionProposalType.SendMessage,
          messageIntent: {
            creatorId: "creator-1",
            parts: [{ kind: GQL.AffiliateMessagePartKind.Text, text: "Your sample was approved." }],
          },
        },
      ],
    } as unknown as Partial<GQL.ActionProposal>);

    expect(resolveProposalMessageDisplay(proposal)).toEqual({
      text: "Your sample was approved.",
      contentCleared: false,
    });
  });

  it("falls back to the delivered message once the draft has been scrubbed", () => {
    const proposal = sendMessageProposal(GQL.ActionProposalStatus.Executed, {
      deliveredMessage: {
        deliveryId: "delivery-1",
        status: GQL.AffiliateDeliveryStatus.Sent,
        channel: GQL.AffiliateMessageChannel.PlatformChat,
        parts: [
          { sequence: 2, kind: GQL.AffiliateMessagePartKind.Text, text: "Second line" },
          { sequence: 1, kind: GQL.AffiliateMessagePartKind.Text, text: "First line" },
        ],
      },
    } as unknown as Partial<GQL.ActionProposal>);

    expect(resolveProposalMessageDisplay(proposal)).toEqual({
      text: "First line\nSecond line",
      contentCleared: false,
    });
  });

  it("reports cleared content for a closed proposal that kept neither draft nor delivery", () => {
    for (const status of [
      GQL.ActionProposalStatus.Expired,
      GQL.ActionProposalStatus.Superseded,
      GQL.ActionProposalStatus.Rejected,
      GQL.ActionProposalStatus.Executed,
      GQL.ActionProposalStatus.ExecutionFailed,
    ]) {
      expect(resolveProposalMessageDisplay(sendMessageProposal(status)), status).toEqual({
        text: null,
        contentCleared: true,
      });
    }
  });

  it("treats only provider-accepted delivery statuses as sent", () => {
    for (const status of [
      GQL.AffiliateDeliveryStatus.Sent,
      GQL.AffiliateDeliveryStatus.PartiallySent,
      GQL.AffiliateDeliveryStatus.Submitted,
    ]) {
      expect(
        proposalMessageWasDelivered(
          sendMessageProposal(GQL.ActionProposalStatus.Executed, {
            executionResult: { deliveryId: "delivery-1", deliveryStatus: status },
          } as unknown as Partial<GQL.ActionProposal>),
        ),
        status,
      ).toBe(true);
    }
  });

  it("never claims a failed, cancelled or queued delivery reached the creator", () => {
    for (const status of [
      GQL.AffiliateDeliveryStatus.Failed,
      GQL.AffiliateDeliveryStatus.Cancelled,
      GQL.AffiliateDeliveryStatus.Queued,
    ]) {
      expect(
        proposalMessageWasDelivered(
          sendMessageProposal(GQL.ActionProposalStatus.ExecutionFailed, {
            executionResult: { deliveryId: "delivery-1", deliveryStatus: status },
          } as unknown as Partial<GQL.ActionProposal>),
        ),
        status,
      ).toBe(false);
    }
  });

  it("prefers the delivery's own status over the execution snapshot", () => {
    const proposal = sendMessageProposal(GQL.ActionProposalStatus.ExecutionFailed, {
      executionResult: {
        deliveryId: "delivery-1",
        deliveryStatus: GQL.AffiliateDeliveryStatus.Failed,
      },
      deliveredMessage: {
        deliveryId: "delivery-1",
        status: GQL.AffiliateDeliveryStatus.Failed,
        parts: [{ sequence: 1, kind: GQL.AffiliateMessagePartKind.Text, text: "Attempted body" }],
      },
    } as unknown as Partial<GQL.ActionProposal>);

    expect(proposalMessageWasDelivered(proposal)).toBe(false);
    expect(resolveProposalMessageDisplay(proposal)).toEqual({
      text: "Attempted body",
      contentCleared: false,
    });
  });

  it("does not treat a proposal without any delivery as sent", () => {
    expect(proposalMessageWasDelivered(sendMessageProposal(GQL.ActionProposalStatus.Expired))).toBe(
      false,
    );
  });

  it("keeps an open proposal without draft text out of the cleared-content note", () => {
    expect(
      resolveProposalMessageDisplay(sendMessageProposal(GQL.ActionProposalStatus.Pending)),
    ).toEqual({
      text: null,
      contentCleared: false,
    });
  });

  it("leaves proposals that never carried a message untouched", () => {
    const proposal = {
      id: "proposal-no-message",
      status: GQL.ActionProposalStatus.Executed,
      type: GQL.ActionProposalType.NoActionNeeded,
      steps: [],
    } as unknown as GQL.ActionProposal;

    expect(resolveProposalMessageDisplay(proposal)).toEqual({
      text: null,
      contentCleared: false,
    });
  });
});

describe("relationship processing status with pending proposals", () => {
  // The agenda cannot see PENDING proposals, so its AGENT-owned item keeps
  // deriving AgentRequired after the Agent has produced its proposal; the
  // detail card reconciles that into StaffRequired, mirroring the backend.
  it("flips AgentRequired to StaffRequired while proposals are pending", () => {
    expect(
      reconcileAgendaProcessingStatusWithPendingProposals(
        GQL.AffiliateRelationshipProcessingStatus.AgentRequired,
        true,
      ),
    ).toBe(GQL.AffiliateRelationshipProcessingStatus.StaffRequired);
  });

  it("keeps AgentRequired without pending proposals", () => {
    expect(
      reconcileAgendaProcessingStatusWithPendingProposals(
        GQL.AffiliateRelationshipProcessingStatus.AgentRequired,
        false,
      ),
    ).toBe(GQL.AffiliateRelationshipProcessingStatus.AgentRequired);
  });

  it("never masks non-agent statuses into staff work", () => {
    for (const status of [
      GQL.AffiliateRelationshipProcessingStatus.StaffRequired,
      GQL.AffiliateRelationshipProcessingStatus.ExternalWaiting,
      GQL.AffiliateRelationshipProcessingStatus.Idle,
    ]) {
      expect(reconcileAgendaProcessingStatusWithPendingProposals(status, true)).toBe(status);
    }
  });
});

describe("manual tag proposal rows", () => {
  const tagIntentProposal = (
    steps: Array<{ stepId: string; operation: GQL.CreatorTagOperation; manualTagId: string }>,
    referencedManualTags: Array<{ id: string; name: string }>,
  ) =>
    ({
      id: "proposal-tag-1",
      type: GQL.ActionProposalType.ManageCreatorTag,
      status: GQL.ActionProposalStatus.Pending,
      referencedManualTags,
      steps: steps.map((step) => ({
        stepId: step.stepId,
        type: GQL.ActionProposalType.ManageCreatorTag,
        creatorTagIntent: {
          operation: step.operation,
          manualTagId: step.manualTagId,
          contextShopId: "shop-1",
        },
      })),
    }) as unknown as GQL.ActionProposal;

  it("names an ADD target the relationship does not carry yet", () => {
    // referencedManualTags is the only source that can name it: joining against
    // the relationship's own tags would come back empty for every ADD.
    const rows = proposalManualTagRows(
      tagIntentProposal(
        [{ stepId: "step-1", operation: GQL.CreatorTagOperation.Add, manualTagId: "tag-1" }],
        [{ id: "tag-1", name: "VIP" }],
      ),
    );
    expect(rows).toEqual([
      {
        key: "step-1",
        operation: GQL.CreatorTagOperation.Add,
        manualTagId: "tag-1",
        systemTag: null,
        tagName: "VIP",
        contextShopId: "shop-1",
      },
    ]);
  });

  it("shows a renamed tag under its current catalog name", () => {
    const rows = proposalManualTagRows(
      tagIntentProposal(
        [{ stepId: "step-1", operation: GQL.CreatorTagOperation.Remove, manualTagId: "tag-9" }],
        [{ id: "tag-9", name: "Renamed later" }],
      ),
    );
    expect(rows[0]?.tagName).toBe("Renamed later");
    expect(rows[0]?.operation).toBe(GQL.CreatorTagOperation.Remove);
  });

  it("reports a deleted catalog row as an unnamed tag rather than guessing", () => {
    const rows = proposalManualTagRows(
      tagIntentProposal(
        [{ stepId: "step-1", operation: GQL.CreatorTagOperation.Add, manualTagId: "tag-gone" }],
        [],
      ),
    );
    expect(rows[0]?.tagName).toBeNull();
  });

  it("falls back to the proposal-level intent for a stepless proposal", () => {
    const proposal = {
      id: "proposal-legacy",
      type: GQL.ActionProposalType.ManageCreatorTag,
      status: GQL.ActionProposalStatus.Pending,
      steps: [],
      referencedManualTags: [{ id: "tag-2", name: "误打扰" }],
      creatorTagIntent: {
        operation: GQL.CreatorTagOperation.Remove,
        manualTagId: "tag-2",
        contextShopId: null,
      },
    } as unknown as GQL.ActionProposal;
    const rows = proposalManualTagRows(proposal);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.key).toBe("proposal-legacy");
    expect(rows[0]?.tagName).toBe("误打扰");
    expect(rows[0]?.contextShopId).toBeNull();
  });

  it("returns no rows for a proposal that changes no tag", () => {
    const proposal = {
      id: "proposal-message",
      type: GQL.ActionProposalType.SendMessage,
      status: GQL.ActionProposalStatus.Pending,
      steps: [{ stepId: "step-1", type: GQL.ActionProposalType.SendMessage }],
      referencedManualTags: [],
    } as unknown as GQL.ActionProposal;
    expect(proposalManualTagRows(proposal)).toEqual([]);
  });

  it("renders a system tag from its enum without a manual-tag projection", () => {
    const proposal = {
      id: "proposal-system-tag",
      type: GQL.ActionProposalType.ManageCreatorTag,
      status: GQL.ActionProposalStatus.Pending,
      referencedManualTags: [],
      steps: [
        {
          stepId: "step-system-tag",
          type: GQL.ActionProposalType.ManageCreatorTag,
          creatorTagIntent: {
            operation: GQL.CreatorTagOperation.Add,
            systemTag: GQL.AffiliateCreatorSystemTag.NoCampaignDisturb,
          },
        },
      ],
    } as unknown as GQL.ActionProposal;

    expect(proposalManualTagRows(proposal)).toEqual([
      {
        key: "step-system-tag",
        operation: GQL.CreatorTagOperation.Add,
        manualTagId: null,
        systemTag: GQL.AffiliateCreatorSystemTag.NoCampaignDisturb,
        tagName: null,
        contextShopId: null,
      },
    ]);
  });
});

describe("manual tag change source", () => {
  const timelineItem = (
    id: string,
    occurredAt: string,
    eventType: GQL.AffiliateLifecycleEventType,
    actorType: GQL.AffiliateLifecycleActorType,
  ) =>
    ({
      id,
      occurredAt,
      actorType,
      summary: `${eventType} ${id}`,
      businessEvent: { eventType },
    }) as unknown as GQL.AffiliateRelationshipTimelineItem;

  it("reads the newest tag event and keeps HUMAN and AGENT distinct", () => {
    const change = latestManualTagChange([
      timelineItem(
        "a",
        "2026-08-01T00:00:00.000Z",
        GQL.AffiliateLifecycleEventType.TagAdded,
        GQL.AffiliateLifecycleActorType.Human,
      ),
      timelineItem(
        "b",
        "2026-08-03T00:00:00.000Z",
        GQL.AffiliateLifecycleEventType.TagRemoved,
        GQL.AffiliateLifecycleActorType.Agent,
      ),
      timelineItem(
        "c",
        "2026-08-02T00:00:00.000Z",
        GQL.AffiliateLifecycleEventType.TagAdded,
        GQL.AffiliateLifecycleActorType.Human,
      ),
    ]);
    expect(change?.occurredAt).toBe("2026-08-03T00:00:00.000Z");
    expect(change?.added).toBe(false);
    expect(change?.actorType).toBe(GQL.AffiliateLifecycleActorType.Agent);
  });

  it("ignores timeline items that are not tag changes", () => {
    const change = latestManualTagChange([
      timelineItem(
        "a",
        "2026-08-05T00:00:00.000Z",
        GQL.AffiliateLifecycleEventType.MessageReceived,
        GQL.AffiliateLifecycleActorType.System,
      ),
    ]);
    expect(change).toBeNull();
  });

  it("tracks system-tag changes separately from manual-tag changes", () => {
    const items = [
      timelineItem(
        "manual",
        "2026-08-05T00:00:00.000Z",
        GQL.AffiliateLifecycleEventType.TagAdded,
        GQL.AffiliateLifecycleActorType.Human,
      ),
      timelineItem(
        "system",
        "2026-08-04T00:00:00.000Z",
        GQL.AffiliateLifecycleEventType.CreatorSystemTagAdded,
        GQL.AffiliateLifecycleActorType.Agent,
      ),
    ];

    expect(latestSystemTagChange(items)).toMatchObject({
      occurredAt: "2026-08-04T00:00:00.000Z",
      added: true,
      actorType: GQL.AffiliateLifecycleActorType.Agent,
    });
    expect(latestManualTagChange(items)?.occurredAt).toBe("2026-08-05T00:00:00.000Z");
  });
});

describe("creator tag catalog wiring", () => {
  const page = readFileSync(
    resolve(process.cwd(), "src/pages/ecommerce/AffiliateManagementPage.tsx"),
    "utf8",
  );

  it("reads the tag catalog from creatorManualTags, not the policy context", () => {
    // Regression: the catalog used to be typed as `{ creatorTags: CreatorTag[] }`
    // on AFFILIATE_POLICY_CONTEXT_QUERY, which returns no such top-level field,
    // so the dropdown was permanently empty.
    expect(page).toContain("CREATOR_MANUAL_TAGS_QUERY");
    expect(page).not.toContain("policyContextData");
    expect(page).not.toContain("GQL.CreatorTag[]");
    expect(page).not.toContain("?.creatorTags");
  });

  it("drops the variables and shop guard the catalog query never needed", () => {
    expect(page).not.toContain("campaignsInput: { shopId: selectedShopId, limit: 1 }");
    expect(page).not.toContain("ALL_CREATOR_TAGS_FILTER");
  });

  it("sends every Relationship-level filter dimension the backend accepts", () => {
    expect(page).toContain("manualTagIds: selectedManualTagIds.length");
    expect(page).toContain("manualTagMatchMode: selectedManualTagIds.length");
    expect(page).toMatch(/systemTags:\s*selectedSystemTags\.length/u);
    expect(page).toMatch(/systemTagMatchMode:\s*selectedSystemTags\.length/u);
    expect(page).toContain("sampleTiers: selectedSampleTiers.length");
    expect(page).toContain("...(creatorShopIds !== null ? { shopIds: creatorShopIds } : {})");
    expect(page).toMatch(
      /shopSampleTiers:\s*singleShopId\s*&&\s*selectedShopSampleTiers\.length/u,
    );
    expect(page).toContain("businessDeveloperId:");
    expect(page).toContain("...affiliateWorkbenchBdInput(selectedBusinessDeveloperId)");
    expect(page).toContain("AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE");
    expect(page).toContain("<AffiliateBusinessDeveloperSelect");
    const creators = page.slice(
      page.indexOf("export const AffiliateCreatorsPage"),
      page.indexOf("function CreatorRelationshipCompactCard"),
    );
    expect(creators).toContain("const selectedBusinessDeveloperId = creatorBusinessDeveloperSelection;");
    expect(creators).not.toContain("ownOrPublicOnly=");
  });

  it("shows collaboration progress and both tag groups on compact creator cards and detail headers", () => {
    const creatorCard = page.slice(
      page.indexOf("function CreatorRelationshipCompactCard"),
      page.indexOf("function AffiliateCollaborationDetailModal"),
    );
    const creatorDetail = page.slice(
      page.indexOf("export function CreatorRelationshipDetailModal"),
      page.indexOf("function CreatorProfilePanel"),
    );
    const chinese = readFileSync(resolve(process.cwd(), "src/i18n/zh.ts"), "utf8");
    const english = readFileSync(resolve(process.cwd(), "src/i18n/en.ts"), "utf8");

    expect(page).toContain('className="affiliate-creator-compact-list"');
    expect(page).toContain('className="affiliate-creator-compact-list-header"');
    expect(page).not.toContain('className="affiliate-creator-table"');
    expect(creatorCard).toContain("affiliate-creator-compact-card");
    expect(creatorCard).toContain("affiliate-creator-compact-metrics");
    expect(creatorCard).toContain("affiliate-creator-compact-relationship");
    expect(creatorCard).toContain("affiliate-creator-compact-status");
    expect(creatorCard).toContain('t("ecommerce.affiliateTeam.businessDeveloper")');
    expect(creatorCard).toContain("businessDeveloperLabel");
    expect(creatorCard).toContain('className="affiliate-creator-owner-link"');
    expect(creatorCard).toContain("onOpenBusinessDeveloper(businessDeveloper.id)");
    expect(creatorCard).toContain("onKeyDown={(event) => event.stopPropagation()}");
    expect(creatorCard).not.toContain("affiliate-creator-compact-next");
    expect(creatorCard).not.toContain("affiliateWorkspace.labels.nextStep");
    expect(creatorCard).not.toContain("affiliate-creator-card-stat-strip");
    expect(creatorCard).toContain("highestCreatorSampleTier");
    expect(creatorCard).toContain("creatorSampleTierLabel(t, sampleTier)");
    expect(creatorCard).toContain("creatorSystemTagLabel(t, tag)");
    expect(creatorCard).toContain("visibleManualTags.map");
    expect(creatorCard).toContain("<CreatorPlatformHandle handle={handle} />");
    expect(creatorCard).not.toContain("<CreatorPlatformId");
    expect(creatorCard).not.toContain("creatorPlatformIdentity(profile)");
    // The collaboration progress is the first badge of the detail header's meta row.
    expect(creatorDetail).toContain("meta={");
    expect(creatorDetail).toContain("creatorSampleTierDisplay(t, cooperationProgressTier)");
    expect(creatorDetail.indexOf("creatorSampleTierDisplay(t, cooperationProgressTier)")).toBeLessThan(
      creatorDetail.indexOf("ecommerce.affiliateWorkspace.creatorRelationshipPrimaryObject"),
    );
    expect(chinese).toContain('sampleTierColumnLabel: "合作进度"');
    expect(chinese).toContain('sampleTierFilterLabel: "合作进度"');
    expect(english).toContain('sampleTierColumnLabel: "Collaboration progress"');
  });

  it("gives cooperating shops a full-width wrapping row without shrinking their names", () => {
    const creatorCard = page.slice(
      page.indexOf("function CreatorRelationshipCompactCard"),
      page.indexOf("function AffiliateCollaborationDetailModal"),
    );
    const css = readFileSync(resolve(process.cwd(), "src/pages/ecommerce/components/AffiliateUi.css"), "utf8");
    expect(creatorCard).toContain('className="affiliate-creator-compact-detail-row affiliate-creator-compact-progress-row"');
    expect(creatorCard).toContain('className="affiliate-creator-compact-values affiliate-creator-shop-list"');
    expect(creatorCard).toContain("relationshipShopIds.map");
    expect(css).toMatch(/\.affiliate-page-frame \.affiliate-creator-compact-progress-row\s*\{[^}]*grid-template-columns:\s*auto minmax\(0, 1fr\)/u);
    expect(css).toMatch(/\.affiliate-page-frame \.affiliate-creator-compact-values\.affiliate-creator-shop-list\s*\{[^}]*flex-wrap:\s*wrap/u);
    expect(css).toMatch(/\.affiliate-page-frame \.affiliate-creator-shop-list > \.affiliate-creator-shop-pill\s*\{[^}]*flex:\s*0 0 auto;[^}]*max-width:\s*100%;[^}]*overflow-wrap:\s*anywhere/u);
  });

  it("uses a flat readable register with dedicated status and responsive information groups", () => {
    const creatorCard = page.slice(
      page.indexOf("function CreatorRelationshipCompactCard"),
      page.indexOf("function AffiliateCollaborationDetailModal"),
    );
    const css = readFileSync(resolve(process.cwd(), "src/pages/ecommerce/components/AffiliateUi.css"), "utf8");
    const titleRow = creatorCard.slice(
      creatorCard.indexOf('className="affiliate-creator-row-title"'),
      creatorCard.indexOf('className="affiliate-creator-row-meta"'),
    );
    expect(titleRow).not.toContain("affiliate-creator-state");
    expect(creatorCard).toContain('className="affiliate-creator-row-state"');
    expect(creatorCard).toContain("systemTags.length > 0 || manualTags.length > 0 ? (");
    expect(css).not.toContain(".affiliate-creator-compact-card::before");
    expect(creatorCard).toContain("<TkRowListRow");
    expect(css).not.toContain(".affiliate-creator-state");
    expect(css).toMatch(/\.affiliate-creator-compact-metrics\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/u);
    expect(css).toContain('grid-template-areas: "identity relationship" "metrics status" "owner owner"');
    expect(css).toContain('grid-template-areas: "identity" "relationship" "metrics" "status" "owner"');
  });

  it("keeps the per-shop tier read-only in the relationship detail", () => {
    // Tiers are backend-derived; the detail must offer no add/remove affordance.
    expect(page).toContain("affiliate-relationship-shop-tier");
    expect(page).not.toContain("onUpdateTier");
    expect(page).not.toContain("setSampleTier");
  });

  it("edits seller-maintained UID and notes without touching operational state", () => {
    const creatorDetail = page.slice(
      page.indexOf("export function CreatorRelationshipDetailModal"),
      page.indexOf("function CreatorProfilePanel"),
    );
    expect(creatorDetail).toContain(
      "UPDATE_AFFILIATE_CREATOR_RELATIONSHIP_SELLER_METADATA_MUTATION",
    );
    expect(creatorDetail).toContain('saveSellerMetadata("sellerProvidedUid"');
    expect(creatorDetail).toContain('saveSellerMetadata("sellerNote"');
    expect(creatorDetail).not.toContain("operationalConfigRevision:");
  });
});

describe("creator TikTok profile link", () => {
  it("builds the public profile URL from the stored handle, with or without a leading @", () => {
    expect(creatorTikTokProfileUrl("astar.2026")).toBe("https://www.tiktok.com/@astar.2026");
    expect(creatorTikTokProfileUrl(" @astar.2026 ")).toBe("https://www.tiktok.com/@astar.2026");
  });

  it("offers no link when the creator has no username", () => {
    expect(creatorTikTokProfileUrl(null)).toBeNull();
    expect(creatorTikTokProfileUrl("  ")).toBeNull();
    expect(creatorTikTokProfileUrl("@")).toBeNull();
  });

  it("has the button label in every locale", async () => {
    for (const code of ["en", "zh", "de", "es", "fr", "id", "it", "th"]) {
      await i18n.changeLanguage(code);
      const label = i18n.t("ecommerce.affiliateWorkspace.openCreatorTikTokProfile");
      expect(label).not.toBe("ecommerce.affiliateWorkspace.openCreatorTikTokProfile");
      expect(label).toContain("TikTok");
    }
    await i18n.changeLanguage("en");
  });
});

describe("Creator timeline event details in the seller's language", () => {
  const event = (
    overrides: Partial<GQL.AffiliateRelationshipTimelineEvent>,
  ): GQL.AffiliateRelationshipTimelineEvent =>
    ({
      lifecycleEventId: "event-1",
      eventType: GQL.AffiliateLifecycleEventType.TagAdded,
      entityType: GQL.AffiliateLifecycleEntityType.AffiliateCreatorRelationship,
      entityId: "relationship-1",
      displaySummary: "Added creator tag: Skincare",
      manualTagName: null,
      manualTagDeletedFromCatalog: false,
      systemTag: null,
      samplePlatformStatus: null,
      decisionRelevant: false,
      ...overrides,
    }) as GQL.AffiliateRelationshipTimelineEvent;

  it("renders tag, system tag and TikTok status details in Chinese, never the English summary", async () => {
    await i18n.changeLanguage("zh");
    const t = i18n.t.bind(i18n);
    expect(relationshipTimelineEventDetailLines(event({ manualTagName: "Skincare" }), t)).toEqual([
      "标签：Skincare",
    ]);
    expect(
      relationshipTimelineEventDetailLines(
        event({
          eventType: GQL.AffiliateLifecycleEventType.TagRemoved,
          manualTagName: "Skincare",
          manualTagDeletedFromCatalog: true,
        }),
        t,
      ),
    ).toEqual(["标签：Skincare", "这个标签已从标签列表中删除。"]);
    expect(
      relationshipTimelineEventDetailLines(
        event({
          eventType: GQL.AffiliateLifecycleEventType.CreatorSystemTagAdded,
          systemTag: GQL.AffiliateCreatorSystemTag.NoCampaignDisturb,
        }),
        t,
      ),
    ).toEqual(["系统标签：勿扰"]);
    expect(
      relationshipTimelineEventDetailLines(
        event({
          eventType: GQL.AffiliateLifecycleEventType.SampleApplicationTerminalStateFirstObserved,
          samplePlatformStatus: GQL.TikTokSampleApplicationPlatformStatus.OverdueCancelled,
        }),
        t,
      ),
    ).toEqual(["TikTok 状态：已过期"]);
    expect(
      relationshipTimelineEventDetailLines(
        event({ eventType: GQL.AffiliateLifecycleEventType.ContentDetected }),
        t,
      ),
    ).toEqual([]);
    await i18n.changeLanguage("en");
  });

  it("falls back to the summary when the structured field is missing or the event is AI-written", () => {
    const t = i18n.t.bind(i18n);
    expect(relationshipTimelineEventDetailLines(event({ manualTagName: null }), t)).toBeNull();
    expect(
      relationshipTimelineEventDetailLines(
        event({ eventType: GQL.AffiliateLifecycleEventType.ProposalCreated }),
        t,
      ),
    ).toBeNull();
  });

  it("labels every TikTok sample status in every language", async () => {
    for (const language of ["en", "zh", "de", "es", "fr", "id", "it", "th"]) {
      await i18n.changeLanguage(language);
      for (const status of Object.values(GQL.TikTokSampleApplicationPlatformStatus)) {
        const key = `ecommerce.affiliateWorkspace.timelineDetails.samplePlatformStatuses.${status}`;
        expect(i18n.t(key)).not.toBe(key);
      }
    }
    await i18n.changeLanguage("en");
  });
});

describe("Creator timeline messages without text", () => {
  const messageItem = (
    parts: Array<Partial<GQL.AffiliateHistoryPart>>,
    textPreview: string | null = null,
  ): GQL.AffiliateRelationshipTimelineItem =>
    ({
      id: "timeline-message-1",
      kind: GQL.AffiliateRelationshipTimelineItemKind.Message,
      occurredAt: "2026-11-07T00:00:00.000Z",
      relatedIds: {},
      summary: "CREATOR FREE_SAMPLE_CARD",
      message: {
        channel: GQL.AffiliateMessageChannel.PlatformChat,
        direction: GQL.AffiliateCreatorMessageDirection.Creator,
        messageType: "FREE_SAMPLE_CARD",
        textPreview,
        shopName: "VitaCore Official US",
        parts: parts.map((part) => ({ inline: false, agentReadable: false, ...part })),
      },
    }) as GQL.AffiliateRelationshipTimelineItem;

  it("names image and card messages in Chinese instead of the backend's type summary", async () => {
    await i18n.changeLanguage("zh");
    const t = i18n.t.bind(i18n);
    expect(
      relationshipTimelineDetail(
        messageItem([{ kind: GQL.AffiliateHistoryPartKind.Attachment, mimeType: "image/jpeg", providerType: "IMAGE" }]),
        t,
      ),
    ).toBe("图片\nVitaCore Official US");
    expect(
      relationshipTimelineDetail(messageItem([{ kind: GQL.AffiliateHistoryPartKind.FreeSampleCard }]), t),
    ).toBe("样品申请卡片\nVitaCore Official US");
    expect(
      relationshipTimelineDetail(messageItem([{ kind: GQL.AffiliateHistoryPartKind.ProductCard }]), t),
    ).toBe("商品卡片\nVitaCore Official US");
    expect(relationshipTimelineDetail(messageItem([]), t)).toBe("VitaCore Official US");
    await i18n.changeLanguage("en");
  });

  it("keeps the message text and does not add part labels when the message has text", () => {
    const t = i18n.t.bind(i18n);
    expect(
      relationshipTimelineDetail(
        messageItem([{ kind: GQL.AffiliateHistoryPartKind.Text, text: "Hi" }, { kind: GQL.AffiliateHistoryPartKind.Attachment, mimeType: "image/jpeg" }], "Hi"),
        t,
      ),
    ).toBe("Hi\nVitaCore Official US");
  });

  it("labels every part kind in every language", async () => {
    for (const language of ["en", "zh", "de", "es", "fr", "id", "it", "th"]) {
      await i18n.changeLanguage(language);
      const t = i18n.t.bind(i18n);
      for (const kind of Object.values(GQL.AffiliateHistoryPartKind)) {
        if (kind === GQL.AffiliateHistoryPartKind.Text) continue;
        const label = affiliateHistoryPartLabel({ kind }, t);
        expect(label).toBeTruthy();
        expect(label).not.toContain("ecommerce.");
      }
    }
    await i18n.changeLanguage("en");
  });
});

describe("creatorSellerUidLockedHintKey", () => {
  const base = { detailLoaded: true, canEdit: false, viewerIsBusinessDeveloper: true, hasOwner: false, isProtected: false };

  it("tells a business developer to claim a public creator first", () => {
    expect(creatorSellerUidLockedHintKey(base)).toBe("ecommerce.affiliateWorkspace.sellerProvidedUidClaimFirst");
  });

  it("says who may edit when the creator cannot be claimed or the viewer is not a business developer", () => {
    const ownerOnly = "ecommerce.affiliateWorkspace.sellerProvidedUidOwnerOnly";
    expect(creatorSellerUidLockedHintKey({ ...base, hasOwner: true })).toBe(ownerOnly);
    expect(creatorSellerUidLockedHintKey({ ...base, isProtected: true })).toBe(ownerOnly);
    expect(creatorSellerUidLockedHintKey({ ...base, viewerIsBusinessDeveloper: false })).toBe(ownerOnly);
  });

  it("shows no hint while the detail loads or when the viewer may edit", () => {
    expect(creatorSellerUidLockedHintKey({ ...base, detailLoaded: false })).toBeNull();
    expect(creatorSellerUidLockedHintKey({ ...base, canEdit: true })).toBeNull();
  });

  it("has both hints in every locale", async () => {
    for (const lng of ["en", "zh", "de", "es", "fr", "id", "it", "th"]) {
      await i18n.changeLanguage(lng);
      for (const key of ["sellerProvidedUidClaimFirst", "sellerProvidedUidOwnerOnly"]) {
        expect(i18n.exists(`ecommerce.affiliateWorkspace.${key}`), `${lng} ${key}`).toBe(true);
      }
    }
    await i18n.changeLanguage("en");
  });
});
