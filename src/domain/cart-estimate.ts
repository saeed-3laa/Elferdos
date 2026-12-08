import { formatEgp } from "@/domain/money";
import type { CartItem } from "@/domain/orders";

/**
 * Estimated cart total from the public catalogue prices stored on each cart
 * line. This is an ESTIMATE only, labelled as such wherever it is shown:
 * the server (quote_order / preview_price) is authoritative for the final
 * price, special customer prices and offers, and availability is confirmed
 * at order review. Never present this as the final total.
 *
 * Lines added before prices were stored on the cart (old localStorage carts)
 * have no price; the estimate is then incomplete and no total is shown.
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
