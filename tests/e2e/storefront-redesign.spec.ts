import {test, expect} from "@playwright/test";
import {openFrontendFixture, prepareFrontendFixture} from "../helpers/frontend-fixture";

test.beforeAll(async ({request}, info) => {
  info.setTimeout(120_000);
  await prepareFrontendFixture(request);
});

for (const width of [320, 390, 768, 1440]) {
  test(`commerce layout and purchase controls remain usable at ${width}px`, async ({page}, info) => {
    await page.setViewportSize({width, height: 1000});
    await page.emulateMedia({reducedMotion: "reduce"});
    await openFrontendFixture(page, "store");
    const search = page.getByRole("combobox", {name: "ابحث في منتجات الجملة", exact: true});
    await expect(search).toBeVisible();
    await search.focus();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", {name: "بحث في المتجر", exact: true})).toBeFocused();
    const category = page.locator(".category-card").first();
    await expect(category).toHaveAttribute("href", /category=50000000-0000-4000-8000-000000000001#products/);
    await expect(category).toHaveAttribute("aria-current", "true");
    for (const img of await page.locator(".category-image img").all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
    }
    // Hero hooks a shop owner in one glance: wholesale in Alexandria,
    // free delivery, cash/InstaPay, and the real range — crisp SVG
    // illustration, no stretched photographic packshots (the brand cutouts
    // are too small, some under 200px, and go pixelated in a collage).
    await expect(page.locator(".hero-art img")).toHaveCount(0);
    await expect(page.locator(".wholesale-illustration")).toBeVisible();
    await expect(page.locator(".intro h1")).toHaveText("جملة لمحلك، لحد بابك.");
    await expect(page.locator(".intro-copy")).toContainText("توصيل مجاني");
    await expect(page.locator(".intro-copy")).toContainText("كاش أو إنستا باي");
    await expect(page.getByRole("link", {name: "اطلب واتساب"})).toHaveAttribute("href", "https://wa.me/201226858272");
    await expect(page.locator(".benefits-row")).toContainText("تشكيلة كاملة لمحلك");
    await expect(page.locator(".benefits-row")).toContainText("منظفات ومشروبات وبقالة");
    await expect(page.locator(".hero-brand-chips")).toContainText("مشروبات غازية");
    await expect(page.locator(".hero-brand-chips")).toContainText("منظفات");
    await expect(page.locator('img[src*="/images/commerce/"]')).toHaveCount(0);
    const offer = page.locator(".product-on-offer");
    const add = offer.getByRole("button", {name: "إضافة للسلة", exact: true});
    await add.scrollIntoViewIfNeeded();
    await expect(offer.locator(".cart-action")).toHaveCSS("opacity", "1");
    await expect(page.locator(".product-unavailable").getByRole("button", {name: "غير متوفر حاليًا"})).toBeDisabled();
    await add.click();
    await expect(offer.getByRole("status")).toHaveText("تمت الإضافة للسلة");
    await expect(page.getByRole("dialog", {name: "سلتك", exact: true})).not.toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ferdous-cart-v1") ?? "[]").length)).toBe(1);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({path: info.outputPath(`commerce-grid-${width}.png`), fullPage: true});
    await page.getByRole("button", {name: "قائمة مختصرة", exact: true}).click();
    await expect(page.locator(".catalog-results")).toHaveAttribute("data-view", "list");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({path: info.outputPath(`commerce-list-${width}.png`), fullPage: true});
  });
}

test("header search submits to the existing catalog query", async ({page}) => {
  await page.goto("/");
  await page.getByRole("combobox", {name: "ابحث في منتجات الجملة", exact: true}).fill("قهوة");
  await page.getByRole("button", {name: "بحث في المتجر", exact: true}).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBe("قهوة");
});
