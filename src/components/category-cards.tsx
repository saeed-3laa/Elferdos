import Image from "next/image";
import Link from "next/link";
import {Icon} from "@/components/icon";
import {brandPackshots, brandPackshotSrc, type BrandPackshotId} from "@/components/brand-packshots";

// Presentation only. Category names, IDs and filter destinations remain catalog data.
// One packshot per tile: the hot-drinks tile shows tea (Coffee Mix has no
// packshot), the cold-drinks tile shows a single Juhayna juice.
function categoryImages(name: string): BrandPackshotId[] {
  if (/ساخن|قهو|كوفي|كوفى|كافيه/.test(name)) return ["lipton-tea-box"];
  if (/منظف|اوكسي|أوكسي/.test(name)) return ["oxi"];
  if (/سكر|غذائ|بقال/.test(name)) return ["alfanar-sugar"];
  if (/لبن|ألبان|البان|حليب|بخيره|بخيرة/.test(name)) return ["juhayna-milk", "bekhero-milk"];
  if (/عصير|عصائر|جهين/.test(name)) return ["juhayna-juice"];
  if (/مشروب|غازي|بيبسي|كوكا|كولا/.test(name)) return ["juhayna-juice"];
  return [];
}

export function CategoryCards({categories, selected, href}: {
  categories: {id: string; name: string}[];
  selected: string;
  href: (id: string) => string;
}) {
  if (!categories.length) return null;
  return <section className="category-section" aria-labelledby="categories-title">
    <div className="section-heading"><div><h2 id="categories-title">كل قسم، يكمل رفوفك</h2><p>وصل لاحتياجات محلك بسهولة</p></div><a className="text-link" href="#products">كل المنتجات <Icon name="arrow"/></a></div>
    <div className="category-cards">{categories.slice(0, 6).map((category, index) => <Link className={`category-card ${selected === category.id ? "is-selected" : ""}`} key={category.id} href={href(category.id)} aria-current={selected === category.id ? "true" : undefined}>
      <div className="category-image category-packshots">{categoryImages(category.name).length ? categoryImages(category.name).map((id, imageIndex) => <Image key={id} src={brandPackshotSrc(id)} alt="" width={brandPackshots[id].width} height={brandPackshots[id].height} sizes="(max-width: 650px) 70px, 110px" priority={index === 0 && imageIndex === 0}/>) : <Icon name="box"/>}</div>
      <span>{category.name}<Icon name="arrow"/></span>
    </Link>)}</div>
  </section>;
}
