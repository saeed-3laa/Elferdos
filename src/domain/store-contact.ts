// Public warehouse contact. Single source of truth for the store header,
// footer and password-help page. The phone number is the owner's real
// number; the WhatsApp link is derived from it (Egyptian mobile, 01… ->
// wa.me/201…). No street address or opening hours are known, so none are
// invented here.
export const STORE_PHONE = "01226858272";
export const STORE_WHATSAPP_URL = whatsappUrlForPhone(STORE_PHONE);

const PHONE_PATTERN = /^\+?[0-9]{7,15}$/;

/** A configured STORE_SUPPORT_PHONE wins when it looks like a phone number. */
export function resolveStorePhone(configured?: string): string {
  const value = configured?.trim() ?? "";
  return PHONE_PATTERN.test(value) ? value : STORE_PHONE;
}

/**
 * Server-side phone, safe to call from components that are also bundled for
 * the browser (test fixture): `process` does not exist there, so the
 * configured value is only read when it does.
 */
export function storeSupportPhoneFromEnv(): string {
  const configured =
    typeof process !== "undefined"
      ? process.env.STORE_SUPPORT_PHONE
      : undefined;
  return resolveStorePhone(configured);
}

/** wa.me link for an Egyptian mobile: 012… -> 2012…, +2012… stays 2012…. */
export function whatsappUrlForPhone(phone: string): string {
  const digits = phone.trim().replace(/^\+/, "");
  const international = digits.startsWith("0") ? `20${digits.slice(1)}` : digits;
  return `https://wa.me/${international}`;
}
