import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/account-shell";

export const metadata: Metadata = {
  title: "سياسة الخصوصية | الفردوس لتجارة الجملة",
  description: "البيانات التي نجمعها عند تسجيل حساب المحل وكيفية استخدامها في الطلبات والتوصيل، واسترجاع كلمة المرور عبر إدارة المخزن فقط.",
};

export default function PrivacyPage() {
  return <AccountShell title="سياسة الخصوصية" intro="بيانات محلك تُستخدم للطلب والتوصيل فقط.">
    <section className="form-panel">
      <h2>البيانات التي نجمعها</h2>
      <p>عند إنشاء حساب محل نسجّل اسم المحل واسم التاجر ورقم الهاتف وعنوان المحل، إضافةً إلى بيانات الطلبات والعناوين التي تحفظها.</p>
      <h2>كيف نستخدمها</h2>
      <p>تُستخدم هذه البيانات لتجهيز طلباتك وتوصيلها إلى محلك وإدارة حسابك، ولا تُستخدم لغير ذلك.</p>
      <h2>كلمة المرور</h2>
      <p>تسجيل الدخول برقم الهاتف وكلمة المرور. استرجاع كلمة المرور يتم عبر إدارة المخزن فقط بعد التحقق من هويتك وبيانات المحل، ولا تشارك كلمة المرور القديمة مع أي شخص.</p>
      <p><Link className="text-link" href="/help/password">مساعدة في تسجيل الدخول</Link></p>
    </section>
  </AccountShell>;
}
