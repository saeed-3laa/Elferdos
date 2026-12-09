import type { MetadataRoute } from "next";
import { SITEMAP_PATHS, publicOrigin } from "@/domain/seo";
import { createPublicClient } from "@/server/supabase/public";

// Lists the real public routes: the homepage, one filtered homepage URL per
// catalogue category, and the public account-flow and policy pages. Category
// URLs are read from the catalogue when it is configured; without a backend
// the sitemap degrades to the static routes instead of failing. The policy
// pages are owned by the sibling policy-pages branch; this sitemap lists
// them so the merged tree has a complete sitemap.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = publicOrigin();
  const entries: MetadataRoute.Sitemap = SITEMAP_PATHS.map((path) => ({
    url: `${origin}${path}`,
    lastModified: new Date(),
  }));
  const client = createPublicClient();
  if (client) {
    try {
      const { data } = await client
        .from("categories")
        .select("id")
        .order("name")
        .limit(500);
      for (const category of data ?? []) {
        entries.push({
          url: `${origin}/?category=${encodeURIComponent(category.id)}`,
          lastModified: new Date(),
        });
      }
    } catch {
      // Static routes above are still a valid sitemap without categories.
    }
  }
  return entries;
}
