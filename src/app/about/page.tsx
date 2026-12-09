import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/account-shell";

export const metadata: Metadata = {
  title: "عن الفردوس | الفردوس لتجارة الجملة",
  description: "الفردوس لتجارة الجملة: مخزن جملة في الإسكندرية يوزّع المنظفات والمشروبات والبقالة لأصحاب المحلات، بوحدات جملة كاملة وتوصيل مجاني.",
};

export default function AboutPage() {
  return <AccountShell title="عن الفردوس" intro="شريك محلك في الجملة.">
    <section className="form-panel">
      <p>الفردوس لتجارة الجملة مخزن جملة في الإسكندرية يوزّع بضاعته لمحلات التجزئة.</p>
      <p>نوفر المنظفات والمشروبات الساخنة والباردة والبقالة، والبيع بوحدات جملة كاملة: كراتين وبالتات، وليس بالقطع المفردة.</p>
      <p>التوصيل مجاني داخل الإسكندرية، عادةً من نفس اليوم وحتى يومين، والدفع كاش أو إنستا باي.</p>
      <p>تصفّح المنتجات متاح للجميع، ولإرسال طلب سجّل حساب محل باسم المحل واسم التاجر ورقم الهاتف وعنوان المحل.</p>
      <p><Link className="text-link" href="/#products">تصفّح المنتجات</Link> · <Link className="text-link" href="/register">إنشاء حساب محل</Link></p>
    </section>
  </AccountShell>;
}
