import { ApolloLink, Observable } from "@apollo/client";
import type { FetchResult } from "@apollo/client";
import { ServerError } from "@apollo/client/errors";

/** What the backend answers (HTTP 400) when an operation names a field it no longer has. */
const VALIDATION_FAILED = "GRAPHQL_VALIDATION_FAILED";

interface ErrorLike {
  message: string;
  extensions?: Record<string, unknown>;
}

export interface StaleBuildDeps {
  /** The build the backend serves, as already delivered by the release subscription; "" if none yet. */
  servedReleaseId(): string;
  /** Record a build id found by the one-off query; this is what shows the top bar. */
  setServedReleaseId(releaseId: string): void;
  /** Ask the backend once which build the page's channel serves; null when there is no answer. */
  fetchServedReleaseId(): Promise<string | null>;
  /** Whether `releaseId` is another build than the one running in this tab. */
  isOtherRelease(releaseId: string): boolean;
  /** The text shown in place of the validation error. */
  staleMessage(): string;
}

function validationErrors(errors: readonly ErrorLike[] | undefined): readonly ErrorLike[] | null {
  return errors?.some((e) => e.extensions?.code === VALIDATION_FAILED) ? errors : null;
}

/**
 * Over HTTP, Apollo Client 4 turns a 400 whose body is `application/json` into a thrown
 * `ServerError` and keeps the GraphQL body only as text; a 400 in `application/graphql-response+json`
 * arrives as an ordinary result with `errors`. Read both.
 */
function validationErrorsOfFailure(error: unknown): readonly ErrorLike[] | null {
  if (!ServerError.is(error)) return null;
  try {
    const body = JSON.parse(error.bodyText) as { errors?: ErrorLike[] };
    return validationErrors(body.errors);
  } catch {
    return null;
  }
}

/**
 * An old tab keeps querying fields a newer backend dropped, and every such request fails with a
 * validation error that tells the person nothing. When a request fails that way and the backend
 * serves another Panel build than the one in this tab, the link makes the tab show the new-release
 * bar (through `setServedReleaseId`) and turns the failure into "this page is out of date".
 * Any other failure passes through untouched.
 */
export function createStaleBuildErrorLink(deps: StaleBuildDeps): ApolloLink {
  /** Failures arrive in bursts (a page fires several queries): they share one lookup. */
  let lookup: Promise<string | null> | null = null;

  async function tabIsStale(): Promise<boolean> {
    let served = deps.servedReleaseId();
    if (served === "") {
      try {
        lookup ??= deps.fetchServedReleaseId().finally(() => {
          lookup = null;
        });
        served = (await lookup) ?? "";
      } catch (error) {
        // System boundary: the check is a courtesy, the caller still gets its original failure.
        console.error("[panel-release] could not read the served build", error);
        return false;
      }
      if (served === "") return false;
      deps.setServedReleaseId(served);
    }
    return deps.isOtherRelease(served);
  }

  return new ApolloLink((operation, forward) => new Observable<FetchResult>((observer) => {
    const replaced = (errors: readonly ErrorLike[]): FetchResult => ({
      errors: errors.map((error) =>
        error.extensions?.code === VALIDATION_FAILED ? { ...error, message: deps.staleMessage() } : error,
      ),
    }) as FetchResult;

    // Results are delivered in order, and `complete` waits for the check that may still be running.
    let pending: Promise<void> = Promise.resolve();
    const subscription = forward(operation).subscribe({
      next(result) {
        const errors = validationErrors(result.errors as readonly ErrorLike[] | undefined);
        pending = pending.then(async () => {
          const stale = errors !== null && (await tabIsStale());
          observer.next(stale ? { ...result, ...replaced(errors) } : result);
        });
      },
      error(error) {
        const errors = validationErrorsOfFailure(error);
        pending = pending.then(async () => {
          if (errors && (await tabIsStale())) {
            observer.next(replaced(errors));
            observer.complete();
          } else {
            observer.error(error);
          }
        });
      },
      complete: () => void pending.then(() => observer.complete()),
    });
    return () => subscription.unsubscribe();
  }));
}
