import type { Metadata } from "next";
import Link from "next/link";
import { SearchInput } from "@/components/search-input";
import { StatusPanel } from "@/components/status-panel";
import { ProductCard } from "@/components/product-card";
import {CatalogView} from "@/components/catalog-view";
import { catalogQuerySchema, getCatalog } from "@/server/repositories/catalog";
import { groupCatalogItems, groupHasOffer } from "@/domain/catalog-groups";
import {createPublicClient} from "@/server/supabase/public";
import {StoreHeader} from "@/components/store-header";
import {MobileStoreNavigation} from "@/components/store-navigation";
import {StoreFooter} from "@/components/store-footer";
import {Icon} from "@/components/icon";
import {CategoryCards} from "@/components/category-cards";
import {StoreHero} from "@/components/store-hero";
import { PAGE_SEO } from "@/domain/seo";

export const metadata: Metadata = PAGE_SEO["/"];

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = catalogQuerySchema.parse({ q: params.q ?? "", after: params.after,category:params.category??"",sort:params.sort,available:params.available });
  const [catalog,categories]=await Promise.all([getCatalog(query),createPublicClient()?.from("categories").select("id,name").order("name").limit(500)??Promise.resolve({data:[]})]);
  // One card per product: a hot drink with a box unit and a carton unit is
  // grouped into a single card showing both prices, not two cards.
  const groups = catalog.status === "ready" ? groupCatalogItems(catalog.items) : [];
  const offerGroups = groups.filter(groupHasOffer);
  const featureOffers = offerGroups.length > 0 && query.sort === "offers" && !query.after;
  const categoryUrl=(id:string)=>`/?${new URLSearchParams({q:query.q,category:id,sort:query.sort,available:query.available?"1":"0"})}#products`;
  return <div className="storefront">
    <StoreHeader home/>
    <main id="main" className="container store-main">
      <StoreHero compact={!!(query.q||query.category||query.after)} categories={categories.data?.map(c=>c.name)??[]}/>
      <CategoryCards categories={categories.data??[]} selected={query.category} href={categoryUrl}/>
      {featureOffers&&<aside className="offers-banner"><span className="offers-banner-icon"><Icon name="tag"/></span><div><h2>عروض تستاهل مكان على رفك</h2><p>توفير حقيقي لكل وحدة. شوف السعر قبل وبعد الخصم.</p></div><a className="button button-secondary" href="#current-offers">شوف العروض <Icon name="arrow"/></a></aside>}

      <section id="products" className="catalog" aria-labelledby="catalog-title">
        <div className="section-heading"><div><h2 id="catalog-title">المنتجات</h2><p>اختار احتياجات محلك، وجهّز طلبيتك</p></div><span className="section-note">البيع بوحدات جملة كاملة <Icon name="box"/></span></div>
        {!!categories.data?.length&&<div className="category-chips" aria-label="تصفية حسب القسم"><Link href={categoryUrl("")} className={!query.category?"is-selected":""}><Icon name="grid"/>كل الأقسام</Link>{categories.data.map(c=><Link key={c.id} href={categoryUrl(c.id)} className={query.category===c.id?"is-selected":""}>{c.name}</Link>)}</div>}
        {catalog.status === "not-configured" ? <StatusPanel title="الكتالوج قيد التجهيز"><p>جارٍ تجهيز المنتجات والأسعار. استقبال الطلبات لم يبدأ بعد.</p><p>ستظهر هنا المنتجات المتاحة بمجرد اكتمال التجهيز.</p></StatusPanel>
          : catalog.status === "unavailable" ? <StatusPanel title="تعذّر تحميل المنتجات حاليًا" error><p>حاول مرة أخرى بعد قليل.</p><Link className="text-link" href="/">إعادة المحاولة</Link></StatusPanel>
          : <>
            <form action="/#products" method="get" className="search-form"><label htmlFor="product-search">ابحث عن منتج</label><div><SearchInput id="product-search" scope="catalog" label="ابحث عن منتج" maxLength={100} defaultValue={query.q} placeholder="اسم المنتج أو الكود" /><button className="button" type="submit">بحث</button></div><div className="catalog-filters"><label>القسم<select name="category" key={query.category} defaultValue={query.category}><option value="">كل الأقسام</option>{categories.data?.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>الترتيب<select name="sort" key={query.sort} defaultValue={query.sort}><option value="offers">العروض أولًا</option><option value="sku">حسب الكود</option><option value="name">حسب الاسم</option></select></label><label className="checkbox-label"><input name="available" value="1" type="checkbox" defaultChecked={query.available}/>المتاح فقط</label></div></form>
            {catalog.items.length === 0 ? <StatusPanel title={query.q ? "لا توجد منتجات مطابقة" : query.category ? "القسم ده لسه بيتجهز" : "الكتالوج لسه بيتجهز"}><p>{query.q ? "جرّب اسمًا آخر أو كود المنتج الكامل." : "جاري إضافة منتجات القسم — هتظهر هنا أول ما تتضاف بأسعارها."}</p>{query.q && <Link className="text-link" href="/">عرض جميع المنتجات</Link>}</StatusPanel>
              : <CatalogView featured={featureOffers?offerGroups.map(group=><ProductCard key={group.product_id} item={group.units[0]!} units={group.units}/>):undefined}>{groups.filter(group=>!featureOffers||!groupHasOffer(group)).map((group) => <ProductCard key={group.product_id} item={group.units[0]!} units={group.units} />)}</CatalogView>}
            <div className="pagination">{query.after && <Link className="text-link" href={`/?${new URLSearchParams({ q: query.q,category:query.category,sort:query.sort,available:query.available?"1":"0" })}#products`}>العودة للبداية</Link>}{catalog.nextCursor && <Link className="button" href={`/?${new URLSearchParams({ q: query.q, after: catalog.nextCursor,category:query.category,sort:query.sort,available:query.available?"1":"0" })}#products`}>المنتجات التالية</Link>}</div>
            <p className="catalog-disclaimer">التوافر تحدده إدارة المخزن. الأسعار وكميات الطلب تُراجع قبل إرساله.</p>
          </>}
      </section>
      <section className="delivery-card delivery-section" id="delivery" aria-labelledby="delivery-title"><div><p className="eyebrow">طلبك معانا خطوة بخطوة</p><h2 id="delivery-title">من المخزن إلى محلك</h2><p>جهّز طلبية محلك في دقائق، وراجع السعر والتوصيل قبل ما تأكد الطلب.</p></div><dl><div><dt><Icon name="location"/>نطاق التوصيل</dt><dd>كل المناطق المتاحة في الإسكندرية — مجانًا</dd></div><div><dt><Icon name="truck"/>المدة المتوقعة</dt><dd>نفس اليوم وحتى يومين</dd></div><div><dt><Icon name="wallet"/>طرق الدفع</dt><dd>كاش أو إنستا باي</dd></div></dl></section>
      <section className="wholesale-note"><Icon name="box"/><div><h2>وحدة بيع واضحة، وطلب محسوب.</h2><p>الكمية تُحسب بعدد الكراتين أو البالتات. عدد القطع داخل العبوة للمعلومة، والبيع لا يشمل القطع المفردة.</p></div></section>
    </main>
    <StoreFooter/>
    <MobileStoreNavigation/>
  </div>;
}
