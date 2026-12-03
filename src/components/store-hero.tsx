import Image from "next/image";
import Link from "next/link";
import {Icon} from "@/components/icon";
import {brandPackshots, brandPackshotSrc, type BrandPackshotId} from "@/components/brand-packshots";

const featuredBrands: BrandPackshotId[] = ["coca-cola", "pepsi", "oxi", "juhayna-milk", "bekhero-milk", "juhayna-juice", "ahmed-el-sheikh", "alfanar-sugar"];

export function StoreHero({compact = false}: {compact?: boolean}) {
  return <section className={`intro ${compact ? "intro-compact" : ""}`} aria-labelledby="intro-title">
    <div className="intro-content">
      <p className="eyebrow"><Icon name="box"/>احتياجات محلك، في مكان واحد</p>
      <h1 id="intro-title">جملة على قد شغلك.</h1>
      <p className="intro-copy">رفوف مليانة، وطلبية أسهل.<br/>مشروبات، قهوة وشاي، سكر ومنظفات. احتياجات محلك لحد عندك.</p>
      <div className="hero-actions"><a className="button" href="#products">تصفح المنتجات <Icon name="arrow"/></a><Link className="hero-secondary" href="/account/orders">تابع طلباتك <Icon name="arrow"/></Link></div>
      <div className="hero-wholesale"><Icon name="check"/><span>وحدات جملة كاملة وأسعار واضحة</span></div>
    </div>
    <div className="hero-art hero-brand-art hero-products-art">
      <div className="brand-packshot-grid" aria-label="من العلامات المتوفرة لدى مخزن الفردوس">{featuredBrands.map((id, index) => {
        const brand = brandPackshots[id];
        return <div className={`brand-packshot packshot-${id}`} key={id}><Image src={brandPackshotSrc(id, true)} alt={brand.name} width={brand.width} height={brand.height} sizes="(max-width: 650px) 140px, 240px" preload={index < 2}/></div>;
      })}</div>
      <span className="hero-art-label"><Icon name="truck"/><span>من مخزننا، لمحلك<small>توصيل مجاني داخل الإسكندرية</small></span></span>
    </div>
  </section>;
}
