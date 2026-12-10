import type { Product } from "./catalog";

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

export function productJsonLd(product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE_URL}/product/${product.slug}#product`,
    name: product.title,
    description: product.shortDescription,
    sku: product.slug,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    category: product.categoryLabel,
    image: product.images.map((image) => `${SITE_URL}${image.src}`),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
      bestRating: 5,
      worstRating: 1,
    },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: "IRR",
      price: product.price * 10,
      priceValidUntil: "2027-12-31",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#organization` },
    },
  };
}

export function itemListJsonLd(items: Product[], name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/product/${product.slug}`,
      name: product.shortTitle,
    })),
  };
}

export function jsonLdScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
