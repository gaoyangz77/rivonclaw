import { getHost } from "../host/index.js";

/**
 * Put a mutation or query answer into the entity store from inside the store action that made the
 * request, whichever host runs the Panel:
 *
 * - Web host (`stateFeed: "local"`): its GraphQL link has already ingested the answer; writing it
 *   again would only repeat it.
 * - Desktop host (`stateFeed: "stream"`): Desktop ingests into its own store and streams patches
 *   that arrive after the request returns, so the action ingests the answer here as well. Both
 *   writes put the same value into the same field.
 */
export function ingestAnswer(
  self: { ingestGraphQLResponse(data: Record<string, unknown>): void },
  operation: string,
  data: Record<string, unknown> | null | undefined,
): void {
  if (!data) throw new Error(`${operation} returned no data`);
  if (getHost().stateFeed === "local") return;
  self.ingestGraphQLResponse(data);
}
