import { shopRangeIncludesShop, type MemberShopRange } from "./member-shop-range.js";
import type { ScopeShop } from "../../lib/affiliate-bd-shop-scope.js";

export const MEMBER_PAGE_SIZES = [20, 50, 100] as const;
export const DEFAULT_MEMBER_PAGE_SIZE = MEMBER_PAGE_SIZES[0];

/** Whether a member can sign in. "" means any. */
export type MemberStatusFilter = "" | "ACTIVE" | "DISABLED";

export interface MemberFilters {
  search: string;
  /** A role id; "" means any. */
  roleId: string;
  /** A shop id; "" means any. */
  shopId: string;
  status: MemberStatusFilter;
}

export const NO_MEMBER_FILTERS: MemberFilters = { search: "", roleId: "", shopId: "", status: "" };

export function hasMemberFilters(filters: MemberFilters): boolean {
  return (
    filters.search.trim() !== "" ||
    filters.roleId !== "" ||
    filters.shopId !== "" ||
    filters.status !== ""
  );
}

type FilterableMember = {
  id: string;
  name?: string | null;
  email: string;
  roleId?: string | null;
  disabled: boolean;
};

function normalize(value: string | null | undefined): string {
  return (value ?? "").normalize("NFKC").toLocaleLowerCase();
}

/**
 * The members the filter bar keeps: the search matches the name or email (width- and case-folded),
 * the role by id, the status by whether the member can sign in, and the shop by the member's
 * shop range (`shopById` resolves the filter's shop; an unknown shop matches nobody).
 */
export function filterMembers<M extends FilterableMember>(
  members: readonly M[],
  filters: MemberFilters,
  rangeOf: (member: M) => MemberShopRange,
  shopById: (shopId: string) => ScopeShop | null,
): M[] {
  const search = normalize(filters.search.trim());
  const shop = filters.shopId ? shopById(filters.shopId) : null;
  return members.filter((member) => {
    if (search && ![member.name, member.email].some((value) => normalize(value).includes(search))) {
      return false;
    }
    if (filters.roleId && member.roleId !== filters.roleId) return false;
    if (filters.status === "ACTIVE" && member.disabled) return false;
    if (filters.status === "DISABLED" && !member.disabled) return false;
    if (filters.shopId) return shop !== null && shopRangeIncludesShop(rangeOf(member), shop);
    return true;
  });
}

/** One page of a list, counted from 1. */
export function pageOf<T>(items: readonly T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

/** The last page number; at least 1, so an empty list still has a page. */
export function pageCountOf(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}
