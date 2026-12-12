export type BreadcrumbItem = {
  name: string;
  href?: string;
};

// Set this to your production domain before deploying.
export const SITE_URL = "https://hedwig.com";
export const SITE_NAME = "هدویگ";
export const SITE_TITLE = "هدویگ | پت شاپ آنلاین و خرید لوازم حیوانات خانگی";
export const SITE_DESCRIPTION =
  "در پت شاپ آنلاین هدویگ، انواع غذای سگ و گربه، تشویقی، اسباب بازی، لوازم بهداشتی و اکسسوری حیوانات خانگی را با تنوع بالا مشاهده و خریداری کنید.";

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: "Hedwig",
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/brand/logo.svg`,
  },
  sameAs: ["https://www.instagram.com/hedwig"],
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: "+98-910-225-3422",
      contactType: "customer service",
      availableLanguage: ["fa"],
      areaServed: "IR",
    },
  ],
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "fa-IR",
  publisher: { "@id": `${SITE_URL}/#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/products?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.href ? `${SITE_URL}${item.href}` : undefined,
    })),
  };
}

export function jsonLdScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
