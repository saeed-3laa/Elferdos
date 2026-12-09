import {test, expect} from "@playwright/test";
import {openFrontendFixture, prepareFrontendFixture} from "../helpers/frontend-fixture";

test.beforeAll(async ({request}, info) => {
  info.setTimeout(120_000);
  await prepareFrontendFixture(request);
});

test("product cards state each fact once and never repeat the price disclaimer", async ({page}) => {
  await openFrontendFixture(page, "store");
  const cards = page.locator(".product-card");
  await expect(cards).toHaveCount(2);
  for (const card of await cards.all()) {
    // The disclaimer sentence lived on every card; it must be gone from all of them.
    await expect(card).not.toContainText("السعر الخاص");
    await expect(card).not.toContainText("الخصومات لا تُجمع");
    // Stored unit names use the ه spelling; the storefront must show ة.
    await expect(card).not.toContainText("علبه");
    await expect(card).not.toContainText("بالت ");
    // No line restates the unit word: no "سعر الـ…", no "للـ…", no "في كل …",
    // and the quantity label carries no "(علبة)" suffix.
    await expect(card).not.toContainText("سعر الـ");
    await expect(card).not.toContainText("للـ");
    await expect(card).not.toContainText("في كل ");
    await expect(card).not.toContainText("الكمية (");
  }
  // The offer card still carries every fact the buyer needs, once each.
  const offer = page.locator(".product-on-offer");
  await expect(offer.locator(".unit-badge")).toHaveText("كرتونة");
  await expect(offer.locator(".unit-description")).toContainText("٢ علبة · أقل كمية: ١");
  await expect(offer.locator(".unit-options")).toContainText("علبة");
  await expect(offer.locator(".unit-options")).toContainText("كرتونة");
  await expect(offer.locator(".product-price .price")).toContainText("١٠٠٫٠٠ ج.م.");
  await expect(offer.locator(".cart-quantity")).toContainText("الكمية");
});

test("the discount rule lives once in the cart drawer, not on cards", async ({page}) => {
  await openFrontendFixture(page, "store");
  await page.locator(".product-on-offer").getByRole("button", {name: "إضافة للسلة", exact: true}).click();
  // Adding opens the drawer by itself — no header "السلة" click needed.
  const drawer = page.getByRole("dialog", {name: "سلتك", exact: true});
  await expect(drawer).toBeVisible();
  await expect(drawer.locator(".drawer-note")).toHaveText("السعر الخاص يُراجع قبل تأكيد الطلب، والخصومات لا تُجمع.");
  await expect(page.locator("text=الخصومات لا تُجمع")).toHaveCount(1);
  await expect(drawer).not.toContainText("علبه");
});
