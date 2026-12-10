import { GQL } from "@rivonclaw/core";
import { agentAccountKind, type AgentAccountKind } from "./permission-scope.js";

/** The part of the entity store that says what kind of agent account is signed in. */
export interface AgentAccountSource {
  currentUser: {
    agent?: { active: boolean } | null;
    enrolledModules: readonly string[];
  } | null;
  authBootstrap: { status: string };
  shopLifecycle: { status: string };
  shops: { length: number };
}

/**
 * Whether the signed-in account is an agent, and whether it is an agent only (ADR-153).
 *
 * "Agent only" needs to know the account has no shops, so it waits until that is known. On the web
 * host the sign-in bootstrap reads the shop list before it reports `ready`, but only for an account
 * enrolled in the e-commerce module; for that account `shopLifecycle` must also be `ready`, so a
 * shop query that failed (empty list, status not `ready`) is never read as "no shops". Call it
 * while rendering an observer: it reads store fields, which is what makes the view update when the
 * shops arrive.
 */
export function readAgentAccountKind(store: AgentAccountSource): AgentAccountKind {
  const user = store.currentUser;
  // Most accounts are no agent: they never read the shop state here.
  if (!user?.agent?.active) return "none";
  const sells = user.enrolledModules.includes(GQL.ModuleId.GlobalEcommerceSeller);
  return agentAccountKind({
    agentActive: true,
    shopsKnown:
      store.authBootstrap.status === "ready" && (!sells || store.shopLifecycle.status === "ready"),
    shopCount: store.shops.length,
  });
}
