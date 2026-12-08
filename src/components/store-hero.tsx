import {Icon} from "@/components/icon";
import {WholesaleIllustration} from "@/components/wholesale-illustration";
import {STORE_WHATSAPP_URL} from "@/domain/store-contact";

// Hero rebuilt 2026-12-06 to hook a shop owner in one glance: wholesale in
// Alexandria, free delivery, cash or InstaPay, and the real range. The
// value props are store copy grounded in the business rules (delivery
// inside Alexandria is free; payment is cash or InstaPay; sale is in whole
// wholesale units) — the live category list is still the chips below, which
// come from the catalogue, not from a hard-coded list here. No photographic
// packshots: the brand cutouts in the repo are tiny (some under 200px wide)
// and go pixelated when stretched into a collage, so the hero keeps the
// crisp local SVG wholesale illustration. The benefits row lives in this
// component too, so the frontend fixture covers it.
export function StoreHero({compact = false, categories = []}: {compact?: boolean; categories?: string[]}) {
  return <>
  <section className={`intro ${compact ? "intro-compact" : ""}`} aria-labelledby="intro-title">
    <div className="intro-content">
      <p className="eyebrow"><Icon name="box"/>لمحلات البقالة والسوبر ماركت في الإسكندرية</p>
      <h1 id="intro-title">جملة لمحلك، لحد بابك.</h1>
      <p className="intro-copy">منظفات ومشروبات ساخنة وباردة وبقالة — كراتين وبالتات كاملة بأسعار الجملة، توصيل مجاني لحد محلك، والدفع كاش أو إنستا باي.</p>
      <div className="hero-actions"><a className="button" href="#products">تصفح المنتجات <Icon name="arrow"/></a><a className="hero-secondary" href={STORE_WHATSAPP_URL} target="_blank" rel="noreferrer">اطلب واتساب <Icon name="arrow"/></a></div>
    </div>
    <div className="hero-art hero-brand-art">
      <WholesaleIllustration/>
      {categories.length > 0 && <div className="hero-brand-chips" aria-label="أقسام المتجر">{categories.map(category => <span key={category}>{category}</span>)}</div>}
      <span className="hero-art-label"><Icon name="truck"/><span>من مخزننا، لمحلك<small>توصيل مجاني داخل الإسكندرية</small></span></span>
    </div>
  </section>
  <div className="benefits-row"><div><span className="benefit-icon"><Icon name="truck"/></span><p><strong>توصيل مجاني داخل الإسكندرية</strong><small>عادةً من نفس اليوم وحتى يومين</small></p></div><div><span className="benefit-icon"><Icon name="box"/></span><p><strong>الجملة على أصولها</strong><small>كرتونة أو بالتة، حسب احتياجك</small></p></div><div><span className="benefit-icon"><Icon name="wallet"/></span><p><strong>ادفع بالطريقة اللي تريحك</strong><small>كاش أو إنستا باي</small></p></div><div><span className="benefit-icon"><Icon name="tag"/></span><p><strong>تشكيلة كاملة لمحلك</strong><small>منظفات ومشروبات وبقالة</small></p></div></div>
  </>;
}
