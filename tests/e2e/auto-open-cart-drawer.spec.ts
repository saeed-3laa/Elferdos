import {test, expect} from "@playwright/test";
import {openFrontendFixture, prepareFrontendFixture} from "../helpers/frontend-fixture";

test.beforeAll(async ({request}, info) => {
  info.setTimeout(120_000);
  await prepareFrontendFixture(request);
});

// Adding a product must open the cart drawer by itself: the shop owner
// should see the item and the final total right away, without having to
// find the "السلة" button in the header. The fixture offer card sells one
// carton at 100 EGP, so the drawer total is ١٠٠٫٠٠ ج.م.
for (const width of [390, 1440]) {
  test(`adding a product opens the cart drawer with the final total at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 1000});
    await openFrontendFixture(page, "store");
    const drawer = page.getByRole("dialog", {name: "سلتك", exact: true});
    await expect(drawer).not.toBeVisible();
    await page.locator(".product-on-offer").getByRole("button", {name: "إضافة للسلة", exact: true}).click();
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText("منتج تجريبي للجملة");
    await expect(drawer).toContainText("الإجمالي النهائي بالسعر العام");
    await expect(drawer).toContainText("١٠٠٫٠٠ ج.م.");
    await expect(drawer).not.toContainText("تقديري");
  });
}
