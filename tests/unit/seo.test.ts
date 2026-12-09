import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PAGE_SEO,
  SITEMAP_PATHS,
  isStagingHost,
  publicOrigin,
} from "@/domain/seo";

afterEach(() => vi.unstubAllEnvs());

describe("staging host detection", () => {
  it("treats the DuckDNS staging host as staging", () => {
    expect(isStagingHost("elferdos-staging.duckdns.org")).toBe(true);
    expect(isStagingHost("elferdos-staging.duckdns.org:443")).toBe(true);
    expect(isStagingHost("other.duckdns.org")).toBe(true);
  });
  it("treats local hosts as staging", () => {
    expect(isStagingHost("localhost:3000")).toBe(true);
    expect(isStagingHost("127.0.0.1:3100")).toBe(true);
  });
  it("does not flag a real production domain as staging", () => {
    expect(isStagingHost("elferdos.example.com")).toBe(false);
    expect(isStagingHost("shop.example.test")).toBe(false);
  });
  it("fails closed on an unknown host", () => {
    expect(isStagingHost(null)).toBe(true);
    expect(isStagingHost("")).toBe(true);
  });
});

describe("public origin", () => {
  it("uses APP_ORIGIN when it is a valid bare origin", () => {
    vi.stubEnv("APP_ORIGIN", "https://shop.example.test");
    expect(publicOrigin()).toBe("https://shop.example.test");
  });
  it("falls back to the staging origin when APP_ORIGIN is missing or unsafe", () => {
    vi.stubEnv("APP_ORIGIN", "");
    expect(publicOrigin()).toBe("https://elferdos-staging.duckdns.org");
    vi.stubEnv("APP_ORIGIN", "https://shop.example.test/redirect");
    expect(publicOrigin()).toBe("https://elferdos-staging.duckdns.org");
    vi.stubEnv("APP_ORIGIN", "http://shop.example.test");
    expect(publicOrigin()).toBe("http://shop.example.test");
  });
});

describe("per-page SEO", () => {
  it("gives every public page a different title and description", () => {
    const titles = Object.values(PAGE_SEO).map((entry) => entry.title);
    expect(new Set(titles).size).toBe(titles.length);
    const descriptions = Object.values(PAGE_SEO).map(
      (entry) => entry.description,
    );
    expect(new Set(descriptions).size).toBe(descriptions.length);
    for (const entry of Object.values(PAGE_SEO)) {
      expect(entry.title.trim().length).toBeGreaterThan(0);
      expect(entry.description.trim().length).toBeGreaterThan(0);
    }
  });
  it("covers the homepage, cart, auth, account and policy pages", () => {
    for (const path of [
      "/",
      "/cart",
      "/login",
      "/register",
      "/account",
      "/delivery",
      "/about",
      "/returns",
      "/privacy",
      "/terms",
    ] as const) {
      expect(PAGE_SEO[path]).toBeDefined();
    }
  });
  it("lists every sitemap path with its own SEO entry", () => {
    expect(SITEMAP_PATHS).toContain("/");
    for (const path of SITEMAP_PATHS) {
      expect(PAGE_SEO[path]).toBeDefined();
    }
  });
});
