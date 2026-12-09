import Image from "next/image";
import Link from "next/link";
// Agreed logo, option 1 (2026-12-08): warehouse with cartons and wheat
// laurels, navy + yellow. The header, footer and admin sidebar show the mark
// beside the wordmark as text, as in the approved preview; the full lockup
// lives at /branding/ferdous-logo-full.webp.
export function Brand({admin=false}:{admin?:boolean}) {
  return <Link className="brand brand-identity" href={admin?"/admin":"/"} aria-label={admin?"مخزن الفردوس — الإدارة":"مخزن الفردوس — الرئيسية"}>
    <span className="brand-lockup">
      <Image className="brand-logo" src="/branding/ferdous-logo-mark.webp" width={1016} height={702} sizes="80px" alt="الفردوس لتجارة الجملة" priority />
      <span className="brand-name">الفردوس لتجارة الجملة</span>
    </span>
    <span className="brand-slogan">جملة تسند شغلك</span>
  </Link>;
}
