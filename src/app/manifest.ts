import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/shared/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} | پت شاپ آنلاین`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2f3b62",
    lang: "fa",
    dir: "rtl",
    categories: ["shopping", "pets"],
    icons: [
      {
        src: "/brand/logo.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "محصولات",
        url: "/products",
      },
      {
        name: "سبد خرید",
        url: "/cart",
      },
    ],
    id: SITE_URL,
  };
}
