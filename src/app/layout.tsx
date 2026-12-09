import type { Metadata } from "next";
import { headers } from "next/headers";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "./globals.css";
import "./design-system.css";
import "./storefront-redesign.css";
import {CartProvider} from "@/components/cart-provider";
import { isStagingHost, publicOrigin, SITE_NAME, siteDescription } from "@/domain/seo";

export const dynamic = "force-dynamic";

// Per-request metadata: the robots directive and Open Graph tags depend on
// the host. Staging (DuckDNS/local) is noindex; only a future production
// domain is indexable.
export async function generateMetadata(): Promise<Metadata> {
  const host = (await headers()).get("host");
  const staging = isStagingHost(host);
  const origin = publicOrigin();
  const description = siteDescription();
  return {
    metadataBase: new URL(origin),
    // Plain string, no title template: the homepage title stays exactly the
    // brand name, and every page sets its own full title.
    title: SITE_NAME,
    description,
    icons: {
      icon: [
        { url: "/favicon.ico", type: "image/x-icon" },
        { url: "/branding/favicon.png", type: "image/png" },
      ],
    },
    openGraph: {
      type: "website",
      locale: "ar_EG",
      siteName: SITE_NAME,
      title: SITE_NAME,
      description,
      url: origin,
      images: [
        {
          url: "/branding/ferdous-logo-full.webp",
          width: 1144,
          height: 1157,
          alt: SITE_NAME,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_NAME,
      description,
      images: ["/branding/ferdous-logo-full.webp"],
    },
    robots: staging ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl" data-scroll-behavior="smooth"><body>
    <a className="skip-link" href="#main">انتقل إلى المحتوى</a>
    <CartProvider>{children}</CartProvider>
  </body></html>;
}
