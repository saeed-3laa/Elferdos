// Destinations a guest may be returned to after signing in. The list is
// deliberately closed: only same-site customer pages, never a client-chosen
// external URL. /cart is the checkout entry point; the /account pages are
// the destinations linked from the store header and mobile nav.
export const LOGIN_DESTINATIONS = [
  "/account",
  "/account/orders",
  "/account/addresses",
  "/account/notifications",
  "/cart",
] as const;

export type LoginDestination = (typeof LOGIN_DESTINATIONS)[number];

export function isLoginDestination(value: unknown): value is LoginDestination {
  return (
    typeof value === "string" &&
    (LOGIN_DESTINATIONS as readonly string[]).includes(value)
  );
}

/**
 * The checkout entry point has always been spelled `?next=cart` (bare word)
 * in links and in the login form; accept that spelling as well as the
 * full path. Unknown / missing / external destinations fall back to the
 * account page.
 */
export function resolveLoginDestination(next: unknown): LoginDestination {
  if (next === "cart") return "/cart";
  return isLoginDestination(next) ? next : "/account";
}

export function loginUrlFor(destination: LoginDestination): string {
  if (destination === "/account") return "/login";
  // Keep the established `?next=cart` spelling for the cart destination so
  // existing links and tests keep working; other destinations are encoded.
  if (destination === "/cart") return "/login?next=cart";
  return `/login?next=${encodeURIComponent(destination)}`;
}

/**
 * The `?next=` value to carry in a cross-link between /login and /register.
 * The cart destination keeps its established bare-word spelling (`cart`);
 * the account destination carries no parameter; the rest are encoded paths.
 */
export function nextParamFor(destination: LoginDestination): string | undefined {
  if (destination === "/account") return undefined;
  if (destination === "/cart") return "cart";
  return encodeURIComponent(destination);
}
