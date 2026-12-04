import { describe, expect, it, vi } from "vitest";
import { SidebarCountsModel } from "./SidebarCountsModel.js";

/** Answers each count document by its operation name. */
function clientAnswering(answers: Record<string, () => Promise<unknown>>) {
  return {
    query: vi.fn(({ query, variables }: { query: { definitions: Array<{ name?: { value: string } }> }; variables?: unknown }) => {
      const name = query.definitions[0]!.name!.value;
      const answer = answers[name];
      if (!answer) throw new Error(`unexpected operation ${name}`);
      return answer().then((data) => ({ data, variables }));
    }),
  };
}

const ok = (data: unknown) => () => Promise.resolve(data);
const fails = (message: string) => () => Promise.reject(new Error(message));

const ANSWERS = {
  SidebarCustomerServiceEscalatedCount: ok({ ecommerceGetCustomerServiceInboxCounts: { escalated: 5 } }),
  SidebarAfterSaleToReviewCount: ok({ page: { totalCount: 3 } }),
  SidebarBadReviewPendingCount: ok({ page: { totalCount: 7 } }),
  SidebarWorkbenchPendingConversationCount: ok({ page: { totalCount: 4 } }),
  SidebarWorkbenchOpenSampleCount: ok({ page: { openCount: 6 } }),
  SidebarAgentWorkbenchOpenEscalationCount: ok({ page: { totalCount: 2 } }),
  SidebarAffiliateCampaignAttentionCount: ok({ affiliateCampaignAttentionCount: 3 }),
};

describe("SidebarCountsModel", () => {
  it("reads each count, and the workbench keeps one number per counted tab", async () => {
    const store = SidebarCountsModel.create({}, { apolloClient: clientAnswering(ANSWERS) });
    const failures = await store.refresh([
      "csConversations",
      "afterSales",
      "badReviews",
      "affiliateWorkbenchSamples",
      "affiliateWorkbenchMessages",
      "affiliateWorkbenchEscalations",
      "affiliateCampaignAttention",
    ]);
    expect(failures).toEqual([]);
    expect(store.count("csConversations")).toBe(5);
    expect(store.count("afterSales")).toBe(3);
    expect(store.count("badReviews")).toBe(7);
    expect(store.count("affiliateWorkbenchSamples")).toBe(6);
    expect(store.count("affiliateWorkbenchMessages")).toBe(4);
    expect(store.count("affiliateWorkbenchEscalations")).toBe(2);
    expect(store.count("affiliateCampaignAttention")).toBe(3);
  });

  it("asks only for what the pages count in their default view, one row at most", async () => {
    const client = clientAnswering(ANSWERS);
    const store = SidebarCountsModel.create({}, { apolloClient: client });
    await store.refresh([
      "afterSales",
      "badReviews",
      "affiliateWorkbenchEscalations",
      "affiliateWorkbenchMessages",
      "affiliateWorkbenchSamples",
    ]);
    const variablesOf = (operation: string) =>
      client.query.mock.calls.find(([call]) => call.query.definitions[0]!.name!.value === operation)![0].variables;
    expect(variablesOf("SidebarAfterSaleToReviewCount")).toEqual({ input: { view: "TO_REVIEW", limit: 1 } });
    expect(variablesOf("SidebarBadReviewPendingCount")).toEqual({
      input: { handlingStatuses: ["PENDING"], limit: 1 },
    });
    expect(variablesOf("SidebarAgentWorkbenchOpenEscalationCount")).toEqual({
      input: { status: "OPEN", limit: 1 },
    });
    expect(variablesOf("SidebarWorkbenchPendingConversationCount")).toEqual({ input: { limit: 1 } });
    expect(variablesOf("SidebarWorkbenchOpenSampleCount")).toEqual({ input: { limit: 1 } });
    for (const [call] of client.query.mock.calls) {
      expect((call as { fetchPolicy?: string }).fetchPolicy).toBe("network-only");
    }
  });

  it("lets one source fail without touching the others, and reports it", async () => {
    const error = new Error("after-sale backend down");
    const store = SidebarCountsModel.create(
      {},
      {
        apolloClient: clientAnswering({
          ...ANSWERS,
          SidebarAfterSaleToReviewCount: () => Promise.reject(error),
        }),
      },
    );
    const failures = await store.refresh(["csConversations", "afterSales", "badReviews"]);
    expect(failures).toEqual([{ key: "afterSales", error }]);
    expect(store.count("afterSales")).toBeUndefined();
    expect(store.count("csConversations")).toBe(5);
    expect(store.count("badReviews")).toBe(7);
  });

  it("drops the old number when a later read of that source fails, never showing it as current", async () => {
    let healthy = true;
    const store = SidebarCountsModel.create(
      {},
      {
        apolloClient: clientAnswering({
          ...ANSWERS,
          SidebarBadReviewPendingCount: () =>
            healthy ? Promise.resolve({ page: { totalCount: 7 } }) : fails("boom")(),
        }),
      },
    );
    await store.refresh(["badReviews"]);
    expect(store.count("badReviews")).toBe(7);
    healthy = false;
    const failures = await store.refresh(["badReviews"]);
    expect(failures).toHaveLength(1);
    expect(store.count("badReviews")).toBeUndefined();
  });

  it("treats a response without the number as a failure, not as zero", async () => {
    const store = SidebarCountsModel.create(
      {},
      { apolloClient: clientAnswering({ ...ANSWERS, SidebarAfterSaleToReviewCount: ok({ page: {} }) }) },
    );
    const failures = await store.refresh(["afterSales"]);
    expect(failures).toEqual([{ key: "afterSales", error: expect.any(Error) }]);
    expect(store.count("afterSales")).toBeUndefined();
  });

  it("ignores an older read that lands after a newer one", async () => {
    const resolvers: Array<(value: unknown) => void> = [];
    const store = SidebarCountsModel.create(
      {},
      {
        apolloClient: clientAnswering({
          ...ANSWERS,
          SidebarAfterSaleToReviewCount: () => new Promise((resolve) => resolvers.push(resolve)),
        }),
      },
    );
    const older = store.refresh(["afterSales"]);
    const newer = store.refresh(["afterSales"]);
    resolvers[1]!({ page: { totalCount: 9 } });
    await newer;
    resolvers[0]!({ page: { totalCount: 1 } });
    await older;
    expect(store.count("afterSales")).toBe(9);
  });

  it("drops what an in-flight read brings after clear (another account signed in)", async () => {
    let resolve: (value: unknown) => void = () => {};
    const store = SidebarCountsModel.create(
      {},
      {
        apolloClient: clientAnswering({
          ...ANSWERS,
          SidebarAfterSaleToReviewCount: () => new Promise((r) => (resolve = r)),
        }),
      },
    );
    await store.refresh(["csConversations"]);
    const inFlight = store.refresh(["afterSales"]);
    store.clear();
    resolve({ page: { totalCount: 9 } });
    await inFlight;
    expect(store.count("afterSales")).toBeUndefined();
    expect(store.count("csConversations")).toBeUndefined();
  });
});
