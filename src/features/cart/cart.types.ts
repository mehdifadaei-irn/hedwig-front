import type { CatalogProduct } from "@/features/catalog/catalog.types";

export type CartLine = {
  slug: string;
  qty: number;
};

export type CartItem = {
  product: CatalogProduct;
  qty: number;
  lineTotal: number;
  lineOldTotal: number;
};

export type CartContextValue = {
  lines: CartLine[];
  items: CartItem[];
  count: number;
  subtotal: number;
  oldSubtotal: number;
  savings: number;
  ready: boolean;
  add: (slug: string, qty?: number) => void;
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
};
