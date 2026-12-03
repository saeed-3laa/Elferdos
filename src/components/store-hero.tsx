import Image from "next/image";
import Link from "next/link";
import {Icon} from "@/components/icon";
import {brandPackshots, brandPackshotSrc, type BrandPackshotId} from "@/components/brand-packshots";

function Packshot({id, className = "", duplicate = false}: {id: BrandPackshotId; className?: string; duplicate?: boolean}) {
  const brand = brandPackshots[id];
  return <div className={`brand-packshot packshot-${id} ${className}`}><Image src={brandPackshotSrc(id, true)} alt={duplicate ? "" : brand.name} width={brand.width} height={brand.height} sizes="(max-width: 650px) 100px, 190px"/></div>;
}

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
      <div className="brand-packshot-grid wholesale-stack" role="img" aria-label="رصّة جملة: كرتونة زجاجات بيبسي وكوكاكولا، مسحوق أوكسي، ألبان وعصائر جهينة وبخيره، سكر الفنار، بن أحمد الشيخ وشاي">
        <div className="stack-floor" aria-hidden="true"/>
        <Packshot id="oxi"/>
        <div className="soda-crate" aria-hidden="true">
          <div className="crate-back"/>
          {["pepsi", "pepsi", "pepsi", "coca-cola", "coca-cola", "coca-cola"].map((brand, index) => <Image key={`back-${index}`} className={`crate-bottle bottle-back bottle-${index}`} src={`/images/brands/${brand}-bottle-cutout.webp`} alt="" width={brand === "pepsi" ? 269 : 199} height={brand === "pepsi" ? 900 : 667} sizes="(max-width: 650px) 55px, 95px" preload={index === 1}/>)}
          {["pepsi", "pepsi", "coca-cola", "coca-cola", "coca-cola"].map((brand, index) => <Image key={`front-${index}`} className={`crate-bottle bottle-front bottle-${index}`} src={`/images/brands/${brand}-bottle-cutout.webp`} alt="" width={brand === "pepsi" ? 269 : 199} height={brand === "pepsi" ? 900 : 667} sizes="(max-width: 650px) 55px, 95px"/>)}
          <div className="crate-side"/><div className="crate-front"/>
        </div>
        <Packshot id="juhayna-juice" className="juice-back" duplicate/>
        <Packshot id="juhayna-juice" className="juice-front"/>
        <Packshot id="juhayna-milk" className="milk-back"/>
        <Packshot id="bekhero-milk" className="milk-front"/>
        <Packshot id="alfanar-sugar"/>
        <Packshot id="ahmed-el-sheikh" className="coffee-back" duplicate/>
        <Packshot id="ahmed-el-sheikh" className="coffee-front"/>
        <div className="brand-packshot packshot-tea"><Image src="/images/brands/lipton-tea-box-cutout.webp" alt="شاي" width={1131} height={846} sizes="(max-width: 650px) 130px, 240px"/></div>
      </div>
      <span className="hero-art-label"><Icon name="truck"/><span>من مخزننا، لمحلك<small>توصيل مجاني داخل الإسكندرية</small></span></span>
    </div>
  </section>;
}
