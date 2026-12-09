// SEO and indexing helpers shared by metadata, robots.txt, sitemap.xml and
// the proxy. Indexing is gated on the request host, never on a global
// switch: only a real production domain may be indexed. Staging (DuckDNS),
// preview and local hosts always get noindex, so the staging copy can never
// be indexed even if a crawler reaches it.
export const SITE_NAME = "الفردوس لتجارة الجملة";
export const STAGING_ORIGIN = "https://elferdos-staging.duckdns.org";

const SITE_DESCRIPTION =
  "منتجات الجملة لأصحاب المحلات داخل الإسكندرية. كراتين وبالتات كاملة وتوصيل حتى المحل.";

export function siteDescription(): string {
  return SITE_DESCRIPTION;
}

function hostnameOf(host: string | null | undefined): string {
  return (host ?? "").trim().toLowerCase().split(":")[0] ?? "";
}

function stagingEnv(): boolean {
  return (
    typeof process !== "undefined" &&
    process.env.APP_ENV === "staging"
  );
}

/**
 * True when this request is served from a host that must never be indexed:
 * the DuckDNS staging host, any other *.duckdns.org host, localhost, or an
 * explicitly staging environment. Any unknown host fails closed to staging.
 * A future production domain (not DuckDNS, not local) returns false.
 */
export function isStagingHost(host: string | null | undefined): boolean {
  const hostname = hostnameOf(host);
  if (!hostname) return true;
  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]"
  )
    return true;
  if (hostname.endsWith(".duckdns.org")) return true;
  return stagingEnv();
}

/**
 * Canonical origin for absolute metadata/sitemap URLs. Uses APP_ORIGIN when
 * it is a valid bare origin (same rule as siteOrigin), otherwise falls back
 * to the staging origin. Never throws, so metadata rendering works in local
 * development and in tests without configuration.
 */
export function publicOrigin(): string {
  const configured =
    typeof process !== "undefined" ? process.env.APP_ORIGIN : undefined;
  if (configured) {
    try {
      const url = new URL(configured);
      if (
        (url.protocol === "https:" || url.protocol === "http:") &&
        !url.username &&
        !url.password &&
        url.pathname === "/" &&
        !url.search &&
        !url.hash
      )
        return url.origin;
    } catch {
      // Fall through to the staging fallback below.
    }
  }
  return STAGING_ORIGIN;
}

/** Per-page title and description. Every public page has its own entry.
 * Titles are full strings (no layout template) so the homepage title stays
 * exactly the brand name. The five policy entries mirror the policy pages'
 * own metadata verbatim. */
export const PAGE_PATHS = [
  "/",
  "/cart",
  "/login",
  "/register",
  "/account",
  "/delivery",
  "/about",
  "/returns",
  "/privacy",
  "/terms",
] as const;
export type PageSeoPath = (typeof PAGE_PATHS)[number];
export const PAGE_SEO: Record<
  PageSeoPath,
  { title: string; description: string }
> = {
  "/": {
    title: "الفردوس لتجارة الجملة",
    description:
      "اطلب احتياجات محلك بالجملة من الفردوس: مشروبات ساخنة وباردة ومواد غذائية ومنظفات، كراتين وبالتات كاملة وتوصيل مجاني داخل الإسكندرية.",
  },
  "/cart": {
    title: "السلة وإرسال الطلب | الفردوس لتجارة الجملة",
    description:
      "راجع كميات السلة وأسعار الجملة، وسجّل الدخول لاختيار عنوان التوصيل وإرسال طلب محلك.",
  },
  "/login": {
    title: "تسجيل الدخول لحساب المحل | الفردوس لتجارة الجملة",
    description:
      "ادخل برقم موبايلك وكلمة المرور للوصول لحساب محلك ومتابعة طلباتك وعناوين التوصيل.",
  },
  "/register": {
    title: "إنشاء حساب جديد للمحل | الفردوس لتجارة الجملة",
    description:
      "سجّل محلك في الفردوس لتجارة الجملة: اسم المحل واسم التاجر ورقم الموبايل وعنوان المحل، وابدأ الطلب بالجملة داخل الإسكندرية.",
  },
  "/account": {
    title: "بيانات حسابي | الفردوس لتجارة الجملة",
    description:
      "راجع بيانات محلك وعنوان التوصيل الأساسي، وتابع طلباتك وإشعاراتك من حساب الفردوس.",
  },
  "/delivery": {
    title: "التوصيل والدفع | الفردوس لتجارة الجملة",
    description:
      "التوصيل مجاني داخل الإسكندرية، عادةً من نفس اليوم وحتى يومين، والدفع كاش أو إنستا باي.",
  },
  "/about": {
    title: "عن الفردوس | الفردوس لتجارة الجملة",
    description:
      "الفردوس لتجارة الجملة: مخزن جملة في الإسكندرية يوزّع المنظفات والمشروبات والبقالة لأصحاب المحلات، بوحدات جملة كاملة وتوصيل مجاني.",
  },
  "/returns": {
    title: "المرتجعات | الفردوس لتجارة الجملة",
    description:
      "المرتجعات متاحة بعد تسليم الطلب فقط، وتُعتمد بعد تأكيد استلام البضاعة المرتجعة، وتُحدَّث الفاتورة بالمبلغ المستحق رده.",
  },
  "/privacy": {
    title: "سياسة الخصوصية | الفردوس لتجارة الجملة",
    description:
      "البيانات التي نجمعها عند تسجيل حساب المحل وكيفية استخدامها في الطلبات والتوصيل، واسترجاع كلمة المرور عبر إدارة المخزن فقط.",
  },
  "/terms": {
    title: "الشروط والأحكام | الفردوس لتجارة الجملة",
    description:
      "شروط الطلب من الفردوس لتجارة الجملة: لا حد أدنى إجمالي للطلب، سعر الخادم هو المعتمد، والخصومات لا تتراكم.",
  },
};

/** Public paths listed in sitemap.xml (account pages need a login). */
export const SITEMAP_PATHS: PageSeoPath[] = [
  "/",
  "/cart",
  "/login",
  "/register",
  "/delivery",
  "/about",
  "/returns",
  "/privacy",
  "/terms",
];
