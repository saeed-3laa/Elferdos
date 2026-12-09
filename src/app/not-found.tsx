import Link from "next/link";
import { StoreHeader } from "@/components/store-header";
import { StoreFooter } from "@/components/store-footer";
import { MobileStoreNavigation } from "@/components/store-navigation";
import { createPublicClient } from "@/server/supabase/public";

// The four shop categories, in homepage order. Category links filter the
// catalogue by id when the catalogue is configured; when it is not (or the
// lookup fails) they fall back to the catalogue section so the 404 page
// never depends on the database to render.
const CATEGORY_NAMES = ["مشروبات ساخنة", "مشروبات باردة", "مواد غذائية", "منظفات"] as const;

async function categoryLinks(): Promise<{ name: string; href: string }[]> {
  try {
    const result = await (createPublicClient()?.from("categories").select("id,name").order("name").limit(500) ?? Promise.resolve({ data: [] as { id: string; name: string }[] | null }));
    const ids = new Map((result.data ?? []).map((c) => [c.name, c.id]));
    return CATEGORY_NAMES.map((name) => ({ name, href: ids.has(name) ? `/?category=${ids.get(name)}#products` : "/#products" }));
  } catch {
    return CATEGORY_NAMES.map((name) => ({ name, href: "/#products" }));
  }
}

export default async function NotFound() {
  const links = await categoryLinks();
  return <div className="storefront">
    <StoreHeader/>
    <main id="main" className="container error-page">
      <h1>الصفحة غير موجودة</h1>
      <p>الرابط اللي جيت منه مش موجود، أو الصفحة اتنقلت. تقدر ترجع للرئيسية أو تتصفح أقسام المتجر.</p>
      <Link className="button" href="/">العودة للمنتجات</Link>
      <nav aria-label="أقسام المتجر"><ul>{links.map((link) => <li key={link.name}><Link href={link.href}>{link.name}</Link></li>)}</ul></nav>
    </main>
    <StoreFooter/>
    <MobileStoreNavigation/>
  </div>;
}
