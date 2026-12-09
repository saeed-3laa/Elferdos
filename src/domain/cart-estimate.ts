import { formatEgp } from "@/domain/money";
import type { CartItem } from "@/domain/orders";

/**
 * Cart total from the public catalogue prices stored on each cart line.
 * The public unit prices shown on product cards are the public prices, so
 * the total computed from them is the FINAL public total: exact, not an
 * estimate, and shown as final to guests before login. After login the
 * server (quote_order / preview_price) may still apply special customer
 * prices and offers, and availability is confirmed at order review; the
 * server quote then replaces this public total, and the final price at
 * submission is always recalculated on the server. Never present this as
 * an estimate.
 *
 * Lines added before prices were stored on the cart (old localStorage carts)
 * have no price; the total is then incomplete and no total is shown.
 */
export type CartEstimate = {
  lines: { unit_id: string; lineTotalPiastres: number }[];
  /** Total in piastres, or null when any line has no stored public price. */
  totalPiastres: number | null;
  complete: boolean;
};

export function cartEstimate(items: CartItem[]): CartEstimate {
  const lines = items.map((item) => ({
    unit_id: item.unit_id,
    lineTotalPiastres:
      item.price_piastres === undefined ? 0 : item.price_piastres * item.quantity,
  }));
  const complete = items.every((item) => item.price_piastres !== undefined);
  return {
    lines,
    totalPiastres: complete
      ? items.reduce(
          (sum, item) => sum + (item.price_piastres ?? 0) * item.quantity,
          0,
        )
      : null,
    complete,
  };
}

export function formatCartEstimateTotal(items: CartItem[]): string | null {
  const estimate = cartEstimate(items);
  return estimate.totalPiastres === null
    ? null
    : formatEgp(estimate.totalPiastres);
}
