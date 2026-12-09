import { test, expect } from "@playwright/test";
import { openFrontendFixture, prepareFrontendFixture } from "../helpers/frontend-fixture";

test.beforeAll(async ({ request }, info) => {
  info.setTimeout(120_000);
  await prepareFrontendFixture(request);
});

// The footer brand sits in a narrow first grid column: the horizontal
// lockup overflowed the white box and the name was clipped at its left edge
// ("الفردوس لتجارة ال…", "الجملة" missing) at desktop widths.
for (const width of [390, 768, 1024, 1280, 1440]) {
  test(`footer logo shows the full name unclipped at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openFrontendFixture(page, "store");
    const brand = page.locator(".footer-brand .brand");
    await brand.scrollIntoViewIfNeeded();
    await expect(brand.locator(".brand-name")).toHaveText("الفردوس لتجارة الجملة");
    const clipped = await brand.evaluate((el: HTMLElement) => {
      const name = el.querySelector(".brand-name") as HTMLElement | null;
      if (!name) return "no brand name";
      const box = el.getBoundingClientRect();
      const nameBox = name.getBoundingClientRect();
      if (nameBox.left < box.left - 0.5) return "name overflows the box on the left";
      if (nameBox.right > box.right + 0.5) return "name overflows the box on the right";
      if (nameBox.top < box.top - 0.5 || nameBox.bottom > box.bottom + 0.5) return "name overflows the box vertically";
      if (el.scrollWidth > el.clientWidth + 0.5) return "brand box has horizontal overflow";
      return null;
    });
    expect(clipped).toBeNull();
  });
}
