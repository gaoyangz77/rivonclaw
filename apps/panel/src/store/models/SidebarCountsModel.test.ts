import { CombinedGraphQLErrors } from "@apollo/client";
import { describe, expect, it, vi } from "vitest";
import { SidebarCountsModel } from "./SidebarCountsModel.js";

type Answer = { data?: unknown; error?: unknown };

/** Answers the one `SidebarCounts` request with what `answer` returns for its variables. */
function clientAnswering(answer: (variables: Record<string, boolean>) => Promise<Answer>) {
  return {
    query: vi.fn(
      ({
        query,
        variables,
      }: {
        query: { definitions: Array<{ name?: { value: string } }> };
        variables: Record<string, boolean>;
      }) => {
        const name = query.definitions[0]!.name!.value;
        if (name !== "SidebarCounts") throw new Error(`unexpected operation ${name}`);
        return answer(variables);
      },
    ),
  };
}

const ALL_COUNTS = {
  csConversations: 5,
  afterSales: 3,
  badReviews: 7,
  affiliateWorkbenchSamples: 6,
  affiliateWorkbenchMessages: 4,
  affiliateWorkbenchEscalations: 2,
  affiliateCampaignAttention: 3,
};

/** What the Backend returns: only the selected counts. */
function selected(variables: Record<string, boolean>, overrides: Record<string, number | null> = {}) {
  const counts = { ...ALL_COUNTS, ...overrides } as Record<string, number | null>;
  return Object.fromEntries(Object.entries(counts).filter(([key]) => variables[key]));
}

const healthy = (variables: Record<string, boolean>) =>
  Promise.resolve({ data: { sidebarCounts: selected(variables) } });

function fieldError(field: string, message: string) {
  return new CombinedGraphQLErrors({
    errors: [{ message, path: ["sidebarCounts", field] }],
  } as never);
}

describe("SidebarCountsModel", () => {
  it("reads every count in one request, the workbench keeping one number per counted tab", async () => {
    const client = clientAnswering(healthy);
    const store = SidebarCountsModel.create({}, { apolloClient: client });
    const failures = await store.refresh(Object.keys(ALL_COUNTS) as never);
    expect(failures).toEqual([]);
    expect(client.query).toHaveBeenCalledTimes(1);
    for (const [key, value] of Object.entries(ALL_COUNTS)) {
      expect(store.count(key as never)).toBe(value);
    }
  });

  it("selects only the asked counts, never from the cache, keeping partial answers", async () => {
    const client = clientAnswering(healthy);
    const store = SidebarCountsModel.create({}, { apolloClient: client });
    await store.refresh(["afterSales", "affiliateWorkbenchEscalations"]);
    const [call] = client.query.mock.calls[0]!;
    expect(call.variables).toEqual({
      csConversations: false,
      afterSales: true,
      badReviews: false,
      affiliateWorkbenchSamples: false,
      affiliateWorkbenchMessages: false,
      affiliateWorkbenchEscalations: true,
      affiliateCampaignAttention: false,
    });
    expect(call).toMatchObject({ fetchPolicy: "network-only", errorPolicy: "all" });
    expect(store.count("csConversations")).toBeUndefined();
  });

  it("lets one count fail without touching the others, and reports it", async () => {
    const store = SidebarCountsModel.create(
      {},
      {
        apolloClient: clientAnswering((variables) =>
          Promise.resolve({
            data: { sidebarCounts: selected(variables, { afterSales: null }) },
            error: fieldError("afterSales", "after-sale backend down"),
          }),
        ),
      },
    );
    const failures = await store.refresh(["csConversations", "afterSales", "badReviews"]);
    expect(failures).toEqual([{ key: "afterSales", error: new Error("after-sale backend down") }]);
    expect(store.count("afterSales")).toBeUndefined();
    expect(store.count("csConversations")).toBe(5);
    expect(store.count("badReviews")).toBe(7);
  });

  it("fails every asked count when the request itself fails", async () => {
    const error = new Error("network down");
    const store = SidebarCountsModel.create(
      {},
      { apolloClient: clientAnswering(() => Promise.resolve({ data: undefined, error })) },
    );
    const failures = await store.refresh(["csConversations", "badReviews"]);
    expect(failures).toEqual([
      { key: "csConversations", error },
      { key: "badReviews", error },
    ]);
  });

  it("fails every asked count when the client throws", async () => {
    const error = new Error("socket closed");
    const store = SidebarCountsModel.create(
      {},
      { apolloClient: clientAnswering(() => Promise.reject(error)) },
    );
    const failures = await store.refresh(["afterSales"]);
    expect(failures).toEqual([{ key: "afterSales", error }]);
  });

  it("drops the old number when a later read of that count fails, never showing it as current", async () => {
    let up = true;
    const store = SidebarCountsModel.create(
      {},
      {
        apolloClient: clientAnswering((variables) =>
          up
            ? healthy(variables)
            : Promise.resolve({
                data: { sidebarCounts: selected(variables, { badReviews: null }) },
                error: fieldError("badReviews", "boom"),
              }),
        ),
      },
    );
    await store.refresh(["badReviews"]);
    expect(store.count("badReviews")).toBe(7);
    up = false;
    const failures = await store.refresh(["badReviews"]);
    expect(failures).toHaveLength(1);
    expect(store.count("badReviews")).toBeUndefined();
  });

  it("treats an answer without the number as a failure, not as zero", async () => {
    const store = SidebarCountsModel.create(
      {},
      { apolloClient: clientAnswering(() => Promise.resolve({ data: { sidebarCounts: {} } })) },
    );
    const failures = await store.refresh(["afterSales"]);
    expect(failures).toEqual([{ key: "afterSales", error: expect.any(Error) }]);
    expect(store.count("afterSales")).toBeUndefined();
  });

  it("ignores an older read that lands after a newer one", async () => {
    const resolvers: Array<(value: Answer) => void> = [];
    const store = SidebarCountsModel.create(
      {},
      { apolloClient: clientAnswering(() => new Promise((resolve) => resolvers.push(resolve))) },
    );
    const older = store.refresh(["afterSales"]);
    const newer = store.refresh(["afterSales"]);
    resolvers[1]!({ data: { sidebarCounts: { afterSales: 9 } } });
    await newer;
    resolvers[0]!({ data: { sidebarCounts: { afterSales: 1 } } });
    await older;
    expect(store.count("afterSales")).toBe(9);
  });

  it("drops what an in-flight read brings after clear (another account signed in)", async () => {
    let resolveLater: (value: Answer) => void = () => {};
    let first = true;
    const store = SidebarCountsModel.create(
      {},
      {
        apolloClient: clientAnswering((variables) => {
          if (first) {
            first = false;
            return healthy(variables);
          }
          return new Promise((resolve) => (resolveLater = resolve));
        }),
      },
    );
    await store.refresh(["csConversations"]);
    const inFlight = store.refresh(["afterSales"]);
    store.clear();
    resolveLater({ data: { sidebarCounts: { afterSales: 9 } } });
    await inFlight;
    expect(store.count("afterSales")).toBeUndefined();
    expect(store.count("csConversations")).toBeUndefined();
  });

  it("sends nothing when asked for no counts", async () => {
    const client = clientAnswering(healthy);
    const store = SidebarCountsModel.create({}, { apolloClient: client });
    expect(await store.refresh([])).toEqual([]);
    expect(client.query).not.toHaveBeenCalled();
  });
});
