"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CatalogProduct } from "./catalog";

const STORAGE_KEY = "hedwig:cart:v1";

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

type CartContextValue = {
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

const CartContext = createContext<CartContextValue | null>(null);

const seedLines: CartLine[] = [
  { slug: "dog-food-solace-adult", qty: 1 },
  { slug: "cat-food-royal-canin-indoor-7", qty: 2 },
  { slug: "cat-wet-food-vitabif-tuna", qty: 2 },
  { slug: "cat-treat-chestd-box", qty: 1 },
  { slug: "dog-food-solace-puppy", qty: 1 },
  { slug: "cat-food-royal-canin-kitten", qty: 1 },
];

function parseLines(
  raw: string | null,
  validSlugs: Set<string>,
): CartLine[] | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;

    const lines = parsed
      .map((entry) => {
        if (
          typeof entry === "object" &&
          entry !== null &&
          "slug" in entry &&
          "qty" in entry
        ) {
          const slug = String(entry.slug);
          const qty = Number(entry.qty);
          if (validSlugs.has(slug) && Number.isFinite(qty) && qty > 0) {
            return { slug, qty: Math.min(Math.floor(qty), 99) };
          }
        }
        return null;
      })
      .filter((entry): entry is CartLine => entry !== null);

    return lines;
  } catch {
    return null;
  }
}

export function CartProvider({
  children,
  products,
}: {
  children: React.ReactNode;
  products: CatalogProduct[];
}) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const productMap = useMemo(
    () => new Map(products.map((product) => [product.slug, product])),
    [products],
  );
  const validSlugs = useMemo(() => new Set(productMap.keys()), [productMap]);

  useEffect(() => {
    const stored = parseLines(
      window.localStorage.getItem(STORAGE_KEY),
      validSlugs,
    );
    if (stored) {
      setLines(stored);
    } else {
      setLines(seedLines);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedLines));
    }
    setReady(true);
  }, [validSlugs]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return;
      const stored = parseLines(event.newValue, validSlugs);
      if (stored) setLines(stored);
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [validSlugs]);

  const add = useCallback(
    (slug: string, qty = 1) => {
      const product = productMap.get(slug);
      if (!product) return;

      setLines((current) => {
        const existing = current.find((line) => line.slug === slug);
        if (existing) {
          return current.map((line) =>
            line.slug === slug
              ? {
                  ...line,
                  qty: Math.min(line.qty + qty, Math.max(product.stock, 1)),
                }
              : line,
          );
        }
        return [...current, { slug, qty: Math.min(qty, product.stock) }];
      });
    },
    [productMap],
  );

  const remove = useCallback((slug: string) => {
    setLines((current) => current.filter((line) => line.slug !== slug));
  }, []);

  const setQty = useCallback(
    (slug: string, qty: number) => {
      if (qty <= 0) {
        setLines((current) => current.filter((line) => line.slug !== slug));
        return;
      }

      const product = productMap.get(slug);
      if (!product) return;

      setLines((current) =>
        current.map((line) =>
          line.slug === slug
            ? { ...line, qty: Math.min(Math.floor(qty), product.stock) }
            : line,
        ),
      );
    },
    [productMap],
  );

  const clear = useCallback(() => setLines([]), []);

  const items = useMemo<CartItem[]>(
    () =>
      lines.flatMap((line) => {
        const product = productMap.get(line.slug);
        if (!product) return [];
        return [
          {
            product,
            qty: line.qty,
            lineTotal: product.price * line.qty,
            lineOldTotal: product.oldPrice * line.qty,
          },
        ];
      }),
    [lines, productMap],
  );

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((total, item) => total + item.lineTotal, 0);
    const oldSubtotal = items.reduce(
      (total, item) => total + item.lineOldTotal,
      0,
    );

    return {
      lines,
      items,
      count: items.reduce((total, item) => total + item.qty, 0),
      subtotal,
      oldSubtotal,
      savings: Math.max(oldSubtotal - subtotal, 0),
      ready,
      add,
      remove,
      setQty,
      clear,
    };
  }, [items, lines, ready, add, remove, setQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
