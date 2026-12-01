import type { Metadata } from "next";
import type { Content } from "./content";
import { SITE } from "./site";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Public address: SITE_URL wins, then the Vercel production domain. */
export const SITE_URL = process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3100");

const path = (lang: string) => (lang === "ky" ? "/ky" : "/");
export const absolute = (lang: string) => new URL(path(lang), SITE_URL).toString();

export function pageMetadata(t: Content): Metadata {
  return {
    ...t.meta,
    metadataBase: new URL(SITE_URL),
    robots: SITE.demo ? { index: false, follow: false } : undefined,
    alternates: {
      canonical: path(t.lang),
      languages: { ru: "/", ky: "/ky", "x-default": "/" },
    },
    openGraph: {
      ...t.meta,
      type: "website",
      siteName: SITE.name,
      url: path(t.lang),
      locale: t.lang === "ky" ? "ky_KG" : "ru_KG",
      alternateLocale: t.lang === "ky" ? "ru_KG" : "ky_KG",
    },
    twitter: { ...t.meta, card: "summary_large_image" },
  };
}

/** Only facts the owner confirmed: no street address, prices or ratings. */
export function jsonLd(t: Content) {
  const data = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: SITE.name,
    description: t.meta.description,
    url: absolute(t.lang),
    logo: new URL("/logo.svg", SITE_URL).toString(),
    email: SITE.email,
    ...(SITE.phone ? { telephone: SITE.phone } : {}),
    sameAs: [SITE.telegramHref],
    address: { "@type": "PostalAddress", addressLocality: "Ош", addressCountry: "KG" },
    areaServed: { "@type": "City", name: "Ош" },
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
