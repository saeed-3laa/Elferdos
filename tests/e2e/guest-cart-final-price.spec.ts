import {test, expect} from "@playwright/test";

// A guest cart seeded from localStorage: 2 cartons at 100 EGP each, so the
// final public total is 200 EGP. The cart is stored under the same key the
// cart provider reads (ferdous-cart-v1) and matches cartSchema.
const GUEST_CART = JSON.stringify([
  {
    unit_id: "30000000-0000-4000-8000-000000000001",
    quantity: 2,
    name: "صنف اختبار",
    unit_name: "كرتونة",
    price_piastres: 10000,
  },
]);

test.beforeEach(async ({page}) => {
  await page.addInitScript((cart) => {
    localStorage.setItem("ferdous-cart-v1", cart);
  }, GUEST_CART);
});

test("guest cart drawer shows the final public total, never an estimate", async ({page}) => {
  await page.goto("/");
  await page.getByRole("button", {name: "السلة", exact: true}).first().click();
  const drawer = page.getByRole("dialog", {name: "سلتك", exact: true});
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText("الإجمالي النهائي بالسعر العام");
  await expect(drawer).toContainText("٢٠٠٫٠٠ ج.م.");
  await expect(drawer).not.toContainText("تقديري");
  await expect(drawer).toContainText("الأسعار الخاصة والعروض بتظهر بعد تسجيل الدخول");
});

test("guest cart page shows the final public total before login", async ({page}) => {
  await page.goto("/cart");
  // Scope to #main: the cart drawer dialog also renders the same total.
  const main = page.locator("#main");
  await expect(main.getByText("الإجمالي النهائي بالسعر العام")).toBeVisible();
  await expect(main.getByText("٢٠٠٫٠٠ ج.م.").first()).toBeVisible();
  await expect(main).not.toContainText("تقديري");
  // Ordering still requires an account: the guest is sent to log in.
  await expect(page.getByRole("link", {name: "تسجيل الدخول لاستكمال الطلب", exact: true})).toBeVisible();
});
