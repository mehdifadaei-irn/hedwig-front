"use client";

import { useEffect } from "react";
import { trackRecentlyViewed } from "@/features/product/product.recently-viewed";

export function TrackRecentlyViewed({ slug }: { slug: string }) {
  useEffect(() => {
    trackRecentlyViewed(slug);
  }, [slug]);

  return null;
}
