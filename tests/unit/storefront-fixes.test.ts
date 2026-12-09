import { describe, expect, it } from "vitest";
import { cartEstimate, formatCartEstimateTotal } from "@/domain/cart-estimate";
import {
  loginUrlFor,
  nextParamFor,
  resolveLoginDestination,
} from "@/domain/login-redirect";
import {
  STORE_PHONE,
  STORE_WHATSAPP_URL,
  resolveStorePhone,
  storeSupportPhoneFromEnv,
  whatsappUrlForPhone,
} from "@/domain/store-contact";
import type { CartItem } from "@/domain/orders";

const priced = (price: number, quantity: number): CartItem => ({
  unit_id: "30000000-0000-4000-8000-000000000001",
  quantity,
  name: "صنف اختبار",
  unit_name: "كرتونة",
  price_piastres: price,
});

describe("final public cart total from public catalogue prices", () => {
  it("sums public prices into the exact final public total", () => {
    const estimate = cartEstimate([
      priced(30000, 2),
      { ...priced(55500, 1), unit_id: "30000000-0000-4000-8000-000000000002" },
    ]);
    expect(estimate.complete).toBe(true);
    expect(estimate.totalPiastres).toBe(115500);
    expect(formatCartEstimateTotal([
      priced(30000, 2),
      { ...priced(55500, 1), unit_id: "30000000-0000-4000-8000-000000000002" },
    ])).toContain("ج.م.");
  });
  it("has no total for carts saved before prices were stored", () => {
    const legacy: CartItem = {
      unit_id: "30000000-0000-4000-8000-000000000001",
      quantity: 6,
      name: "منتج اختبار محفوظ",
      unit_name: "كرتونة",
    };
    const estimate = cartEstimate([legacy, priced(30000, 1)]);
    expect(estimate.complete).toBe(false);
    expect(estimate.totalPiastres).toBeNull();
    expect(formatCartEstimateTotal([legacy])).toBeNull();
  });
  it("totals an empty cart as zero", () => {
    expect(cartEstimate([]).totalPiastres).toBe(0);
  });
});

describe("login redirect destinations", () => {
  it.each(["/account", "/account/orders", "/account/addresses", "/account/notifications", "/cart"])(
    "keeps %s",
    (destination) => {
      expect(resolveLoginDestination(destination)).toBe(destination);
    },
  );
  it.each(["https://evil.example/account", "//evil.example", "/admin", "/staff/login", "", null, undefined])(
    "falls back to /account for %s",
    (destination) => {
      expect(resolveLoginDestination(destination)).toBe("/account");
    },
  );
  it("accepts the established bare-word cart spelling", () => {
    expect(resolveLoginDestination("cart")).toBe("/cart");
    expect(loginUrlFor("/cart")).toBe("/login?next=cart");
    expect(nextParamFor("/cart")).toBe("cart");
    expect(nextParamFor("/account")).toBeUndefined();
    expect(nextParamFor("/account/orders")).toBe("%2Faccount%2Forders");
  });
  it("builds a login URL that keeps the destination", () => {
    expect(loginUrlFor("/account/orders")).toBe(
      "/login?next=%2Faccount%2Forders",
    );
    expect(loginUrlFor("/account")).toBe("/login");
  });
});

describe("warehouse contact", () => {
  it("uses the owner's real phone and WhatsApp by default", () => {
    expect(STORE_PHONE).toBe("01226858272");
    expect(STORE_WHATSAPP_URL).toBe("https://wa.me/201226858272");
    expect(resolveStorePhone()).toBe("01226858272");
    expect(whatsappUrlForPhone("01226858272")).toBe(
      "https://wa.me/201226858272",
    );
  });
  it("prefers a configured support phone and derives its WhatsApp link", () => {
    expect(resolveStorePhone("01000000000")).toBe("01000000000");
    expect(whatsappUrlForPhone("+201000000000")).toBe(
      "https://wa.me/201000000000",
    );
  });
  it("ignores a configured value that is not a phone number", () => {
    expect(resolveStorePhone("not-a-phone")).toBe(STORE_PHONE);
  });
  it("reads the configured phone from the environment when present", () => {
    const previous = process.env.STORE_SUPPORT_PHONE;
    process.env.STORE_SUPPORT_PHONE = "01000000000";
    try {
      expect(storeSupportPhoneFromEnv()).toBe("01000000000");
    } finally {
      if (previous === undefined) delete process.env.STORE_SUPPORT_PHONE;
      else process.env.STORE_SUPPORT_PHONE = previous;
    }
    expect(storeSupportPhoneFromEnv()).toBe(STORE_PHONE);
  });
});
