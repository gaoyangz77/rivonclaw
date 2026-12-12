import { ApolloClient, HttpLink, InMemoryCache, gql } from "@apollo/client";
import { describe, expect, it, vi } from "vitest";
import { createStaleBuildErrorLink, type StaleBuildDeps } from "./stale-build-error-link.js";

const QUERY = gql`
  query Old {
    droppedField
  }
`;

const VALIDATION_BODY = {
  errors: [
    {
      message: 'Cannot query field "droppedField" on type "Query".',
      extensions: { code: "GRAPHQL_VALIDATION_FAILED" },
    },
  ],
};

function respond(status: number, body: unknown, contentType = "application/json") {
  return async () =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": contentType } });
}

function setup(options: {
  fetchImpl: () => Promise<Response>;
  served?: string;
  fetched?: string | null;
}) {
  let served = options.served ?? "";
  const deps = {
    servedReleaseId: () => served,
    setServedReleaseId: vi.fn((id: string) => {
      served = id;
    }),
    fetchServedReleaseId: vi.fn(async () => options.fetched ?? null),
    isOtherRelease: (id: string) => id !== "" && id !== "own.1",
    staleMessage: () => "STALE",
  } satisfies StaleBuildDeps;
  const client = new ApolloClient({
    link: createStaleBuildErrorLink(deps).concat(
      new HttpLink({ uri: "http://x/api/graphql", fetch: options.fetchImpl as never }),
    ),
    cache: new InMemoryCache(),
  });
  const run = () => client.query({ query: QUERY, errorPolicy: "none" }).then(
    () => null,
    (error: Error) => error,
  );
  return { deps, run };
}

describe("old tab after the backend dropped a field", () => {
  it("shows the real shape: HTTP 400 as application/json reaches the link as a ServerError", async () => {
    // Without the link this is what a page gets; it is why the link reads the body text.
    const client = new ApolloClient({
      link: new HttpLink({ uri: "http://x/api/graphql", fetch: respond(400, VALIDATION_BODY) as never }),
      cache: new InMemoryCache(),
    });
    const error = (await client.query({ query: QUERY }).catch((e: Error) => e)) as Error;
    expect(error.name).toBe("ServerError");
    expect(error.message).toContain("status code 400");
  });

  it("replaces the error when the subscription already delivered another build", async () => {
    const { deps, run } = setup({ fetchImpl: respond(400, VALIDATION_BODY), served: "new.2" });
    const error = (await run())!;
    expect(error.message).toBe("STALE");
    expect(deps.fetchServedReleaseId).not.toHaveBeenCalled();
  });

  it("asks once for the served build when none is known, shows the bar through the store and replaces the error", async () => {
    const { deps, run } = setup({ fetchImpl: respond(400, VALIDATION_BODY), fetched: "new.2" });
    const error = (await run())!;
    expect(deps.fetchServedReleaseId).toHaveBeenCalledTimes(1);
    expect(deps.setServedReleaseId).toHaveBeenCalledWith("new.2");
    expect(error.message).toBe("STALE");
  });

  it("also reads a 400 delivered as a GraphQL result (application/graphql-response+json)", async () => {
    const { run } = setup({
      fetchImpl: respond(400, VALIDATION_BODY, "application/graphql-response+json"),
      served: "new.2",
    });
    expect((await run())!.message).toBe("STALE");
  });

  it("keeps the original error when the served build is this one", async () => {
    const { run } = setup({ fetchImpl: respond(400, VALIDATION_BODY), served: "own.1" });
    expect((await run())!.message).toContain("status code 400");
  });

  it("keeps the original error when no build is known or the lookup fails", async () => {
    const unknown = setup({ fetchImpl: respond(400, VALIDATION_BODY), fetched: null });
    expect((await unknown.run())!.message).toContain("status code 400");
    const failing = setup({ fetchImpl: respond(400, VALIDATION_BODY) });
    failing.deps.fetchServedReleaseId.mockRejectedValue(new Error("down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await failing.run())!.message).toContain("status code 400");
  });

  it("leaves every other failure alone, even when the tab is stale", async () => {
    const other = setup({
      fetchImpl: respond(200, { errors: [{ message: "nope", extensions: { code: "FORBIDDEN" } }] }),
      served: "new.2",
    });
    expect((await other.run())!.message).toBe("nope");
    const server = setup({ fetchImpl: respond(500, { errors: [{ message: "boom" }] }), served: "new.2" });
    expect((await server.run())!.message).toContain("status code 500");
    expect(server.deps.fetchServedReleaseId).not.toHaveBeenCalled();
  });
});
