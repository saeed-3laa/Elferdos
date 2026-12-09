import { test, expect } from "@playwright/test";

const CATEGORIES = ["مشروبات ساخنة", "مشروبات باردة", "مواد غذائية", "منظفات"];

test("unknown routes show the store header, footer and category links", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  const header = page.getByRole("banner");
  await expect(header.getByRole("link", { name: "مخزن الفردوس — الرئيسية", exact: true })).toBeVisible();
  await expect(header).toContainText("الفردوس لتجارة الجملة");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("الصفحة غير موجودة");
  for (const name of CATEGORIES) {
    await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
  }
  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText("الفردوس لتجارة الجملة");
  await expect(footer.getByRole("link", { name: "سياسة الخصوصية" })).toBeVisible();
  await expect(footer.getByRole("link", { name: "الشروط والأحكام" })).toBeVisible();
  await expect(page.getByRole("link", { name: "العودة للمنتجات" })).toBeVisible();
});
