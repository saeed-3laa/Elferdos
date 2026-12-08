import Link from "next/link";
import { AccountShell } from "@/components/account-shell";
import { storeSupportPhoneFromEnv } from "@/domain/store-contact";

export default async function PasswordHelp({searchParams}:{searchParams:Promise<{account?:string}>}) {
  const staff=(await searchParams).account==="staff";
  const phone=storeSupportPhoneFromEnv();
  return <AccountShell title="استرجاع كلمة المرور">
    <section className="form-panel auth-panel">
      <p>{staff?"تواصل مع مالك حساب الإدارة للتحقق من هويتك واسترجاع حساب الموظف.":"تواصل مع إدارة مخزن الفردوس للتحقق من هويتك وبيانات المحل قبل استرجاع حسابك."}</p>
      {!staff && <p><a className="text-link" href={`tel:${phone}`}>اتصل بالمخزن <bdi dir="ltr">{phone}</bdi></a></p>}
      <p>لا تشارك كلمة المرور القديمة مع أي شخص.</p>
      <Link className="text-link" href={staff?"/staff/login":"/login"}>العودة لتسجيل الدخول</Link>
    </section>
  </AccountShell>;
}
