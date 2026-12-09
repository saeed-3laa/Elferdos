import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isStagingHost, publicOrigin } from "@/domain/seo";

// Host-gated: the DuckDNS staging host disallows all crawling, so the
// staging copy is never indexed. A future production domain gets the
// permissive rules below instead.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host");
  const sitemap = `${publicOrigin()}/sitemap.xml`;
  if (isStagingHost(host)) {
    return { rules: { userAgent: "*", disallow: "/" }, sitemap };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/account/",
        "/api/",
        "/auth/",
        "/staff/",
        "/security/",
        "/invoices/",
      ],
    },
    sitemap,
  };
}
