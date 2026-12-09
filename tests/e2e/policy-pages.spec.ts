import { test, expect } from "@playwright/test";

const pages = [
  { path: "/delivery", title: "التوصيل والدفع", heading: "التوصيل والدفع" },
  { path: "/about", title: "عن الفردوس", heading: "عن الفردوس" },
  { path: "/returns", title: "المرتجعات", heading: "المرتجعات" },
  { path: "/privacy", title: "سياسة الخصوصية", heading: "سياسة الخصوصية" },
  { path: "/terms", title: "الشروط والأحكام", heading: "الشروط والأحكام" },
] as const;

for (const { path, title, heading } of pages) {
  test(`policy page ${path} returns 200 with its own title and footer link`, async ({ page, request }) => {
    const response = await request.get(path);
    expect(response.ok(), `${path} should return 200`).toBe(true);
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page).toHaveTitle(new RegExp(title));
    const footer = page.locator(".site-footer");
    // The footer also has an in-page "#delivery" anchor with the same label,
    // so match the policy link by its href.
    await expect(footer.locator(`a[href="${path}"]`)).toHaveText(title);
  });
}

test("delivery page states the pre-login total is the final public price", async ({ page }) => {
  await page.goto("/delivery");
  await expect(page.getByText("الإجمالي النهائي بالسعر العام")).toBeVisible();
  await expect(page.locator("main")).not.toContainText("تقدير");
});

test("policy pages do not reuse the homepage title", async ({ request }) => {
  const home = await request.get("/");
  expect(home.ok()).toBe(true);
  const homeTitle = (await home.text()).match(/<title>([^<]*)<\/title>/)?.[1];
  expect(homeTitle).toBe("الفردوس لتجارة الجملة");
  for (const { path } of pages) {
    const html = await (await request.get(path)).text();
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    expect(title).toBeTruthy();
    expect(title).not.toBe(homeTitle);
  }
});
