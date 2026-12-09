import {test, expect} from "@playwright/test";
import {openFrontendFixture, prepareFrontendFixture} from "../helpers/frontend-fixture";

test.beforeAll(async ({request}, info) => {
  info.setTimeout(120_000);
  await prepareFrontendFixture(request);
});

// The add-to-cart button used to stick out past the card background on
// phones, even though the earlier min-width:0 fix and the
// storefront-redesign assertion passed. Both only ever measured the
// featured offer card, which spans the full shelf width. The bug was in
// the regular two-column grid cards: at 360px the quantity stepper
// (two 34px buttons + a 76px input = 146px) was wider than the card's
// 132px content box, so it stretched the .cart-add grid track and the
// width:100% button followed it 1px past the card edge (RTL: left).
// Assert on every card in the grid, not just the offer card.
for (const width of [360, 390]) {
  test(`add-to-cart button and stepper stay inside every card at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 1000});
    await page.emulateMedia({reducedMotion: "reduce"});
    await openFrontendFixture(page, "store");
    const cards = page.locator(".product-card");
    await expect(cards).toHaveCount(2);
    // The second card is a regular two-column grid card, not the
    // full-width offer card in the shelf.
    const grid = await page.evaluate(() => {
      const card = document.querySelectorAll(".product-card")[1]!;
      const grid = card.closest(".product-grid")!;
      return getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    });
    expect(grid).toBe(2);
    for (const card of await cards.all()) {
      const cardBox = (await card.boundingBox())!;
      const buttonBox = (await card.locator(".cart-action .button").boundingBox())!;
      expect(buttonBox.x, "button left edge").toBeGreaterThanOrEqual(cardBox.x);
      expect(buttonBox.y, "button top edge").toBeGreaterThanOrEqual(cardBox.y);
      expect(buttonBox.x + buttonBox.width, "button right edge").toBeLessThanOrEqual(cardBox.x + cardBox.width);
      expect(buttonBox.y + buttonBox.height, "button bottom edge").toBeLessThanOrEqual(cardBox.y + cardBox.height);
      // The stepper is what stretched the track: it must fit too.
      const stepperBox = (await card.locator(".quantity-stepper").boundingBox())!;
      expect(stepperBox.x, "stepper left edge").toBeGreaterThanOrEqual(cardBox.x);
      expect(stepperBox.x + stepperBox.width, "stepper right edge").toBeLessThanOrEqual(cardBox.x + cardBox.width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
