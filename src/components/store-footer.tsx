import Link from "next/link";
import {Brand} from "@/components/brand";
import {Icon} from "@/components/icon";

export function StoreFooter() {
  return <footer className="site-footer"><div className="container footer-inner"><div className="footer-brand"><Brand/><p>شريك محلك في الجملة.<br/><span>الإسكندرية، مصر</span></p></div><div className="footer-links"><strong>تسوّق مع الفردوس</strong><Link href="/#products">المنتجات</Link><Link href="/account/orders">متابعة الطلبات</Link><a href="#delivery">التوصيل والدفع</a></div><div className="footer-links"><strong>حساب المحل</strong><Link href="/account">حسابي</Link><Link href="/account/addresses">عناويني</Link><Link href="/help/password">مساعدة في تسجيل الدخول</Link></div><div className="footer-service"><Icon name="truck"/><strong>من المخزن إلى باب محلك</strong><p>وحدات جملة كاملة<br/>وتوصيل مجاني داخل الإسكندرية</p><span><Icon name="wallet"/>كاش أو إنستا باي</span></div></div><div className="container footer-bottom"><span>الفردوس لتجارة الجملة</span><span>الأسعار والتوافر تُراجع قبل تأكيد الطلب</span></div></footer>;
}
