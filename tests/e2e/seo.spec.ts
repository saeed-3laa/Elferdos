import { test, expect } from "@playwright/test";

// Cold dev compilation of several routes can exceed the default 30s timeout
// on a loaded machine; the assertions themselves are fast once compiled.
test.setTimeout(120_000);

// SEO endpoints and per-page titles. The policy pages themselves are covered
// by tests/e2e/policy-pages.spec.ts; this spec only checks that the sitemap
// lists them, so it stays green on a branch without those pages.
test("robots.txt, sitemap.xml and favicon.ico return 200", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(robots.headers()["content-type"]).toContain("text/plain");
  const robotsText = await robots.text();
  expect(robotsText).toContain("User-Agent: *");
  expect(robotsText).toContain("Sitemap:");
  // Local dev host is treated as staging, so crawling is disallowed here.
  expect(robotsText).toContain("Disallow: /");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(sitemap.headers()["content-type"]).toContain("xml");
  const sitemapText = await sitemap.text();
  for (const path of [
    "/delivery",
    "/about",
    "/returns",
    "/privacy",
    "/terms",
    "/cart",
    "/login",
    "/register",
  ]) {
    expect(sitemapText).toContain(path);
  }

  const favicon = await request.get("/favicon.ico");
  expect(favicon.ok()).toBe(true);
  expect(favicon.headers()["content-type"]).toMatch(/image\/(x-icon|vnd\.microsoft\.icon)/);
});

test("staging responses carry noindex", async ({ page, request }) => {
  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  await page.goto("/");
  const robotsMeta = page.locator('meta[name="robots"]');
  await expect(robotsMeta).toHaveAttribute("content", /noindex/);
});

test("public pages have distinct titles and descriptions", async ({
  request,
}) => {
  // Titles are read from the served HTML (the pattern used by the policy
  // pages spec) rather than browser navigation, so cold dev compilation of
  // four pages cannot trip the test timeout.
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  for (const path of ["/", "/cart", "/login", "/register"]) {
    const response = await request.get(path);
    expect(response.ok(), `${path} should return 200`).toBe(true);
    const html = await response.text();
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    expect(title, `${path} should have a title`).toBeTruthy();
    expect(titles.has(title!), `${path} reuses the title "${title}"`).toBe(
      false,
    );
    titles.set(title!, path);
    const description = html.match(
      /<meta name="description" content="([^"]*)"/,
    )?.[1];
    expect(description, `${path} should have a description`).toBeTruthy();
    expect(
      descriptions.has(description!),
      `${path} reuses the description`,
    ).toBe(false);
    descriptions.set(description!, path);
  }
  expect(titles.get("الفردوس لتجارة الجملة")).toBe("/");
});

test("homepage carries Open Graph and Twitter card tags with the logo", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "الفردوس لتجارة الجملة",
  );
  const ogImage = await page
    .locator('meta[property="og:image"]')
    .getAttribute("content");
  expect(ogImage).toContain("ferdous-logo-full.webp");
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
  const twitterImage = await page
    .locator('meta[name="twitter:image"]')
    .getAttribute("content");
  expect(twitterImage).toContain("ferdous-logo-full.webp");
});
