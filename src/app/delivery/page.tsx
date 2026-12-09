import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/account-shell";

export const metadata: Metadata = {
  title: "التوصيل والدفع | الفردوس لتجارة الجملة",
  description: "التوصيل مجاني داخل الإسكندرية، عادةً من نفس اليوم وحتى يومين، والدفع كاش أو إنستا باي.",
};

export default function DeliveryPage() {
  return <AccountShell title="التوصيل والدفع" intro="من المخزن إلى باب محلك.">
    <section className="form-panel">
      <h2>التوصيل</h2>
      <p>التوصيل مجاني لكل المناطق المتاحة داخل الإسكندرية ولكل الطلبات.</p>
      <p>المدة المتوقعة عادةً من نفس اليوم وحتى يومين.</p>
      <p>عند الطلب اختر عنوانًا محفوظًا ضمن منطقة توصيل مفعّلة.</p>
      <h2>الدفع</h2>
      <p>الدفع كاش أو إنستا باي.</p>
      <h2>السعر النهائي</h2>
      <p>الإجمالي الظاهر قبل تسجيل الدخول هو الإجمالي النهائي بالسعر العام المعلن. الأسعار الخاصة والعروض والتوافر تُؤكد بعد تسجيل الدخول وفي مراجعة الطلب.</p>
      <p><Link className="text-link" href="/#products">تصفّح المنتجات</Link></p>
    </section>
  </AccountShell>;
}
