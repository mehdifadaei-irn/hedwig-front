"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AdminCard,
  AdminPageHeader,
  AdminPagination,
  StatusBadge,
  TableScroll,
} from "@/features/admin/components/ui";
import {
  CopyIcon,
  EditIcon,
  EyeIcon,
  FilterIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "@/shared/components/ui/icons";
import { formatNumber, formatPrice } from "@/shared/lib/format";
import { productStatusMeta } from "../admin.constants";
import type { AdminProduct } from "../admin.types";

export function ProductsManager({ products }: { products: AdminProduct[] }) {
  const [rows, setRows] = useState(products);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))],
    [products],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (status !== "all" && product.status !== status) return false;
      if (!needle) return true;
      return `${product.title} ${product.sku} ${product.category} ${product.brand}`
        .toLowerCase()
        .includes(needle);
    });
  }, [rows, query, category, status]);

  function removeProduct(id: string) {
    setRows((current) => current.filter((product) => product.id !== id));
    setToast("محصول با موفقیت حذف شد");
  }

  async function copySku(sku: string) {
    try {
      await navigator.clipboard.writeText(sku);
      setToast(`کد ${sku} کپی شد`);
    } catch {
      setToast("کپی امکان‌پذیر نبود");
    }
  }

  return (
    <>
      <AdminPageHeader
        title="مدیریت محصولات"
        description="جستجو، ویرایش، حذف و مدیریت موجودی محصولات فروشگاه."
        actions={
          <>
            <Link
              href="/admin/products/new"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-[11px] font-semibold text-white transition hover:bg-primary-hover"
            >
              <PlusIcon size={15} />
              افزودن محصول
            </Link>
            <Link
              href="/admin/categories"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-medium text-muted transition hover:border-primary/30 hover:text-primary"
            >
              دسته‌بندی‌ها
            </Link>
            <Link
              href="/admin/brands"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-medium text-muted transition hover:border-primary/30 hover:text-primary"
            >
              برندها
            </Link>
          </>
        }
      />

      <AdminCard className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line-soft p-3">
          <div className="relative min-w-[200px] flex-1">
            <SearchIcon
              size={15}
              className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-subtle"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جستجوی نام محصول، کد یا برند..."
              className="h-9 w-full rounded-lg border border-line bg-surface pe-9 ps-3 text-[11px] outline-none transition placeholder:text-subtle focus:border-primary/40 focus:bg-white focus:ring-2 focus:ring-primary/10"
            />
          </div>

          <label className="sr-only" htmlFor="product-category-filter">
            دسته‌بندی
          </label>
          <select
            id="product-category-filter"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-9 rounded-lg border border-line bg-white px-2 text-[11px] text-muted outline-none"
          >
            <option value="all">همه دسته‌بندی‌ها</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="product-status-filter">
            وضعیت
          </label>
          <select
            id="product-status-filter"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-9 rounded-lg border border-line bg-white px-2 text-[11px] text-muted outline-none"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">منتشر شده</option>
            <option value="draft">پیش‌نویس</option>
            <option value="out">ناموجود</option>
          </select>

          <button
            type="button"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] text-muted"
          >
            <FilterIcon size={14} />
            فیلتر
          </button>
        </div>

        <TableScroll>
          <table className="w-full min-w-[980px] text-right text-[11px]">
            <thead className="bg-surface text-[10px] text-muted">
              <tr>
                <th className="px-3 py-2.5 font-medium">کد</th>
                <th className="px-3 py-2.5 font-medium">تصویر</th>
                <th className="px-3 py-2.5 font-medium">عنوان محصول</th>
                <th className="px-3 py-2.5 font-medium">دسته</th>
                <th className="px-3 py-2.5 font-medium">قیمت</th>
                <th className="px-3 py-2.5 font-medium">تخفیف</th>
                <th className="px-3 py-2.5 font-medium">موجودی</th>
                <th className="px-3 py-2.5 font-medium">وضعیت</th>
                <th className="px-3 py-2.5 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {filtered.map((product) => {
                const statusMeta = productStatusMeta[product.status];
                return (
                  <tr
                    key={product.id}
                    className="transition hover:bg-surface/60"
                  >
                    <td className="px-3 py-2 text-[10px] text-subtle">
                      {product.sku}
                    </td>
                    <td className="px-3 py-2">
                      <span className="relative block size-10 overflow-hidden rounded-lg border border-line-soft bg-white">
                        <Image
                          src={product.image}
                          alt={product.title}
                          fill
                          sizes="40px"
                          className="object-contain p-1"
                        />
                      </span>
                    </td>
                    <td className="max-w-[230px] px-3 py-2">
                      <p className="line-clamp-1 font-medium text-ink">
                        {product.title}
                      </p>
                      <p className="mt-0.5 text-[9px] text-subtle">
                        {product.brand}
                      </p>
                    </td>
                    <td className="px-3 py-2 text-muted">{product.category}</td>
                    <td className="px-3 py-2">
                      <span className="font-semibold text-ink">
                        {formatPrice(product.price)}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span className="rounded-md bg-sale-soft px-1.5 py-0.5 text-[9px] font-bold text-sale">
                        {formatNumber(product.discount)}٪
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`font-medium ${
                          product.stock < 10 ? "text-sale" : "text-ink"
                        }`}
                      >
                        {formatNumber(product.stock)}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <StatusBadge
                        label={statusMeta.label}
                        tone={statusMeta.tone}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-0.5">
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`مشاهده ${product.title}`}
                          className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-primary-ghost hover:text-primary"
                        >
                          <EyeIcon size={15} />
                        </Link>
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          aria-label={`ویرایش ${product.title}`}
                          className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-primary-ghost hover:text-primary"
                        >
                          <EditIcon size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => copySku(product.sku)}
                          aria-label="کپی کد محصول"
                          className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-surface-mid hover:text-primary"
                        >
                          <CopyIcon size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeProduct(product.id)}
                          aria-label={`حذف ${product.title}`}
                          className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-sale-soft hover:text-sale"
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScroll>

        {filtered.length === 0 ? (
          <div className="px-4 py-12 text-center text-[11px] text-muted">
            محصولی با این مشخصات پیدا نشد.
          </div>
        ) : null}

        <AdminPagination current={filtered.length} total={products.length} />
      </AdminCard>

      {toast ? (
        <output
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-primary px-4 py-2 text-xs text-white shadow-float"
        >
          {toast}
        </output>
      ) : null}
    </>
  );
}
