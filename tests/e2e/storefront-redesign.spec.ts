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
    // Category tiles name the section only — no product counts.
    for (const card of await page.locator(".category-card").all()) {
      await expect(card).not.toContainText(/\d+\s*منتج/);
    }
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
    // Navy + yellow identity: the hero background is navy, not the old
    // light blue, and the brand logo actually loads in header and footer.
    await expect(page.locator(".intro")).toHaveCSS("background-color", "rgb(23, 54, 93)");
    for (const logo of await page.locator(".brand-logo").all()) {
      await expect.poll(() => logo.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
    }
    // Agreed logo option 1: warehouse mark with wheat laurels, not the old mark.
    await expect(page.locator(".brand-logo").first()).toHaveAttribute("src", /ferdous-logo-mark\.webp/);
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
    // Dual prices: the featured card sells by the box and by the carton, and
    // shows both prices; picking a unit changes the price and the quantity.
    // Each unit is named once per picker row — no "سعر الـ…" prefix.
    await expect(offer.locator(".unit-options")).toContainText("علبة");
    await expect(offer.locator(".unit-options")).toContainText("كرتونة");
    await expect(offer.locator(".unit-options")).not.toContainText("سعر الـ");
    await expect(offer.locator(".unit-options")).toContainText("٧٠٫٠٠");
    await expect(offer.locator(".product-price .price")).toContainText("١٠٠٫٠٠ ج.م.");
    await offer.getByRole("radio", { name: /علبة ١٢ قطعة/ }).click();
    await expect(offer.locator(".product-price .price")).toContainText("٧٠٫٠٠ ج.م.");
    await expect(offer.locator(".cart-quantity")).toContainText("الكمية");
    await expect(offer.locator(".cart-quantity")).not.toContainText("الكمية (");
    await offer.getByRole("radio", { name: /كرتونة ٢ علبة/ }).click();
    await expect(offer.locator(".product-price .price")).toContainText("١٠٠٫٠٠ ج.م.");
    // A carton reads as the boxes inside it, never as hundreds of pieces.
    // The description states the contents and the minimum once, without
    // restating the unit name (the badge above already names it).
    await expect(offer.locator(".unit-options")).toContainText("٢ علبة");
    await expect(offer.locator(".unit-options")).not.toContainText("٢٤ قطعة");
    await expect(offer.locator(".unit-description")).toContainText("٢ علبة · أقل كمية: ١");
    await expect(offer.locator(".unit-description")).not.toContainText("كرتونة ·");
    // The add-to-cart button stays inside the card background.
    const cardBox = await offer.boundingBox();
    const buttonBox = await offer.locator(".cart-action .button").boundingBox();
    expect(cardBox && buttonBox && buttonBox.x >= cardBox.x && buttonBox.y >= cardBox.y && buttonBox.x + buttonBox.width <= cardBox.x + cardBox.width && buttonBox.y + buttonBox.height <= cardBox.y + cardBox.height).toBe(true);
    // Compact price picker: small rows, not tall cards.
    if (width === 390) {
      for (const option of await offer.locator(".unit-option").all()) {
        expect((await option.boundingBox())!.height).toBeLessThanOrEqual(56);
      }
      expect(cardBox!.height).toBeLessThan(750);
    }
    const add = offer.getByRole("button", {name: "إضافة للسلة", exact: true});
    await add.scrollIntoViewIfNeeded();
    await expect(offer.locator(".cart-action")).toHaveCSS("opacity", "1");
    await expect(page.locator(".product-unavailable").getByRole("button", {name: "غير متوفر حاليًا"})).toBeDisabled();
    await add.click();
    await expect(offer.getByRole("status")).toHaveText("تمت الإضافة للسلة");
    // Adding opens the cart drawer by itself so the buyer sees the final total.
    const drawer = page.getByRole("dialog", {name: "سلتك", exact: true});
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText("الإجمالي النهائي بالسعر العام");
    await expect(drawer).toContainText("١٠٠٫٠٠ ج.م.");
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ferdous-cart-v1") ?? "[]").length)).toBe(1);
    await drawer.getByRole("button", {name: "إغلاق السلة", exact: true}).click();
    await expect(drawer).not.toBeVisible();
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

test("tab title names the business", async ({page}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("الفردوس لتجارة الجملة");
});

test("hot-drinks tile shows tea and cold-drinks tile shows one Juhayna image", async ({page}) => {
  await page.setViewportSize({width: 390, height: 1000});
  await page.emulateMedia({reducedMotion: "reduce"});
  await openFrontendFixture(page, "store");
  const hotDrinks = page.locator(".category-card", {hasText: "مشروبات ساخنة"});
  await expect(hotDrinks.locator("img")).toHaveCount(1);
  await expect(hotDrinks.locator("img")).toHaveAttribute("src", /lipton-tea-box-cutout\.webp/);
  const coldDrinks = page.locator(".category-card", {hasText: "مشروبات غازية"});
  await expect(coldDrinks.locator("img")).toHaveCount(1);
  await expect(coldDrinks.locator("img")).toHaveAttribute("src", /juhayna-juice\.webp/);
});
