type UserIdentityLike = { name?: string | null; email?: string | null; phone?: string | null };

/**
 * The identifier the user signs in with: the email, or the phone number for an
 * account registered with a phone only (ADR-129).
 */
export function getUserAccountLabel(user: UserIdentityLike): string {
  return user.email || user.phone || "";
}

/**
 * Extract a display initial (single uppercase letter) from a user object.
 * Prefers `name`, falls back to `email`. Returns "?" if both are empty/null.
 */
export function getUserInitial(user: UserIdentityLike): string {
  const source = (user.name || user.email || "").trim();
  if (!source) return "?";
  return source.charAt(0).toUpperCase();
}
