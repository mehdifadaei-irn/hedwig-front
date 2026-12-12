"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AdminCard, AdminPageHeader } from "@/features/admin/components/ui";
import {
  ArrowRightIcon,
  CheckIcon,
  ImageIcon,
  PlusIcon,
  SaveIcon,
  TrashIcon,
  UploadIcon,
} from "@/shared/components/ui/icons";
import { formatNumber, formatPrice } from "@/shared/lib/format";
import { adminBrandTitles, adminCategoryTitles } from "../admin.constants";
import type { AdminProduct, AdminProductStatus } from "../admin.types";

type Row = { id: number; key: string; value: string };

function createRows(values: string[][]): Row[] {
  return values.map(([key, value], index) => ({
    id: index + 1,
    key,
    value,
  }));
}

export function ProductForm({ product }: { product?: AdminProduct }) {
  const router = useRouter();
  const [title, setTitle] = useState(product?.title ?? "");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>(
    product ? [product.image] : [],
  );
  const [specs, setSpecs] = useState<Row[]>(
    createRows([
      ["برند", product?.brand ?? ""],
      ["وزن بسته", ""],
      ["رده سنی", ""],
    ]),
  );
  const [features, setFeatures] = useState<Row[]>(
    createRows([
      ["بافت", ""],
      ["فواید محصول", ""],
    ]),
  );
  const [stock, setStock] = useState(String(product?.stock ?? 10));
  const [price, setPrice] = useState(String(product?.price ?? 0));
  const [discount, setDiscount] = useState(String(product?.discount ?? 0));
  const [category, setCategory] = useState(
    product?.category ?? adminCategoryTitles[0],
  );
  const [brand, setBrand] = useState(product?.brand ?? adminBrandTitles[0]);
  const [status, setStatus] = useState<AdminProductStatus>(
    product?.status ?? "active",
  );
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const finalPrice = useMemo(() => {
    const base = Number(price) || 0;
    const off = Number(discount) || 0;
    return Math.max(base - (base * off) / 100, 0);
  }, [price, discount]);

  function addRow(setter: React.Dispatch<React.SetStateAction<Row[]>>) {
    setter((current) => [...current, { id: Date.now(), key: "", value: "" }]);
  }

  function updateRow(
    setter: React.Dispatch<React.SetStateAction<Row[]>>,
    id: number,
    field: "key" | "value",
    value: string,
  ) {
    setter((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  }

  function removeRow(
    setter: React.Dispatch<React.SetStateAction<Row[]>>,
    id: number,
  ) {
    setter((current) => current.filter((row) => row.id !== id));
  }

  function addImages(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const previews = files.map((file) => URL.createObjectURL(file));
    setImages((current) => [...current, ...previews]);
    event.target.value = "";
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setToast(
      product ? "تغییرات محصول با موفقیت ذخیره شد" : "محصول با موفقیت ایجاد شد",
    );
    setTimeout(() => router.push("/admin/products"), 900);
  }

  return (
    <>
      <AdminPageHeader
        title={product ? "ویرایش محصول" : "افزودن محصول"}
        description={
          product
            ? "اطلاعات محصول را ویرایش کنید و تغییرات را ذخیره کنید."
            : "محصول جدید را با تصاویر، مشخصات و قیمت‌گذاری ایجاد کنید."
        }
        actions={
          <Link
            href="/admin/products"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-medium text-muted transition hover:border-primary/30 hover:text-primary"
          >
            <ArrowRightIcon size={14} />
            بازگشت به محصولات
          </Link>
        }
      />

      <form
        onSubmit={save}
        className="grid gap-3 xl:grid-cols-[300px_minmax(0,1fr)] xl:items-start"
      >
        <div className="order-2 space-y-3 xl:order-1">
          <AdminCard className="p-4">
            <h2 className="border-b border-line-soft pb-2.5 text-xs font-bold text-ink">
              انتشار محصول
            </h2>

            <div className="mt-3 space-y-3">
              <div>
                <label
                  className="mb-1 block text-[10px] text-muted"
                  htmlFor="pub-date"
                >
                  تاریخ انتشار
                </label>
                <div className="grid grid-cols-3 gap-1.5" id="pub-date">
                  {["۱۴۰۵", "۱۲", "۲۰"].map((item) => (
                    <select
                      key={item}
                      className="h-9 rounded-lg border border-line bg-white px-1 text-[10px] text-muted outline-none"
                      defaultValue={item}
                    >
                      <option>{item}</option>
                    </select>
                  ))}
                </div>
              </div>

              <div>
                <label
                  className="mb-1 block text-[10px] text-muted"
                  htmlFor="stock"
                >
                  موجودی محصول
                </label>
                <input
                  id="stock"
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  inputMode="numeric"
                  className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
                />
              </div>

              <div>
                <label
                  className="mb-1 block text-[10px] text-muted"
                  htmlFor="status"
                >
                  وضعیت
                </label>
                <select
                  id="status"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as AdminProductStatus)
                  }
                  className="h-9 w-full rounded-lg border border-line bg-white px-3 text-[11px] text-ink outline-none"
                >
                  <option value="active">منتشر شده</option>
                  <option value="draft">پیش‌نویس</option>
                  <option value="out">ناموجود</option>
                </select>
              </div>

              <div>
                <label
                  className="mb-1 block text-[10px] text-muted"
                  htmlFor="category"
                >
                  دسته‌بندی
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="h-9 w-full rounded-lg border border-line bg-white px-3 text-[11px] text-ink outline-none"
                >
                  {adminCategoryTitles.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  className="mb-1 block text-[10px] text-muted"
                  htmlFor="brand"
                >
                  برند
                </label>
                <select
                  id="brand"
                  value={brand}
                  onChange={(event) => setBrand(event.target.value)}
                  className="h-9 w-full rounded-lg border border-line bg-white px-3 text-[11px] text-ink outline-none"
                >
                  {adminBrandTitles.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-line-soft pt-3">
                <div>
                  <label
                    className="mb-1 block text-[10px] text-muted"
                    htmlFor="price"
                  >
                    قیمت اصلی
                  </label>
                  <input
                    id="price"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    inputMode="numeric"
                    className="h-9 w-full rounded-lg border border-line px-2 text-[10px] outline-none focus:border-primary/40"
                  />
                </div>
                <div>
                  <label
                    className="mb-1 block text-[10px] text-muted"
                    htmlFor="discount"
                  >
                    درصد تخفیف
                  </label>
                  <input
                    id="discount"
                    value={discount}
                    onChange={(event) => setDiscount(event.target.value)}
                    inputMode="numeric"
                    className="h-9 w-full rounded-lg border border-line px-2 text-[10px] outline-none focus:border-primary/40"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-surface p-2.5">
                <p className="text-[9px] text-subtle">قیمت پس از تخفیف</p>
                <p className="mt-0.5 text-sm font-bold text-primary">
                  {formatPrice(finalPrice)}{" "}
                  <span className="text-[9px] font-normal text-subtle">
                    تومان
                  </span>
                </p>
              </div>

              <button
                type="submit"
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                <SaveIcon size={15} />
                {product ? "ذخیره تغییرات" : "انتشار محصول"}
              </button>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setToast("پیش‌نویس ذخیره شد")}
                  className="text-[10px] text-muted transition hover:text-primary"
                >
                  ذخیره در پیش‌نویس
                </button>
                {product ? (
                  <Link
                    href={`/product/${product.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-primary hover:underline"
                  >
                    پیش‌نمایش
                  </Link>
                ) : (
                  <span className="text-[10px] text-subtle">پیش‌نمایش</span>
                )}
              </div>
            </div>
          </AdminCard>

          <AdminCard className="p-4">
            <p className="text-[10px] leading-5 text-subtle">
              پس از انتشار، محصول در فروشگاه نمایش داده می‌شود. برای محصولات
              خوراکی، تاریخ انقضا و شرایط نگهداری را حتماً تکمیل کنید.
            </p>
          </AdminCard>
        </div>

        <div className="order-1 space-y-3 xl:order-2">
          <AdminCard className="p-4">
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="title"
              >
                عنوان محصول
              </label>
              <input
                id="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="مثلاً غذای خشک سگ بالغ سولوئس ۱۲ کیلوگرمی"
                className="h-10 w-full rounded-lg border border-line px-3 text-xs outline-none transition placeholder:text-subtle focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
              />
            </div>

            <div className="mt-3">
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="description"
              >
                توضیحات محصول
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={7}
                placeholder="توضیحات کامل محصول..."
                className="w-full rounded-lg border border-line px-3 py-2 text-[11px] leading-6 outline-none transition placeholder:text-subtle focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
              />
            </div>
          </AdminCard>

          <AdminCard className="p-4">
            <div className="flex items-center justify-between gap-2 border-b border-line-soft pb-2.5">
              <h2 className="text-xs font-bold text-ink">تصاویر محصول</h2>
              <span className="text-[9px] text-subtle">
                {formatNumber(images.length)} تصویر
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {images.map((image, index) => (
                <div
                  key={image}
                  className="group relative size-[72px] overflow-hidden rounded-lg border border-line bg-white"
                >
                  {/* biome-ignore lint/performance/noImgElement: local/preview images */}
                  <img
                    src={image}
                    alt={`تصویر ${index + 1}`}
                    className="size-full object-contain p-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImages((current) =>
                        current.filter((_, imageIndex) => imageIndex !== index),
                      )
                    }
                    aria-label="حذف تصویر"
                    className="absolute end-1 top-1 grid size-5 place-items-center rounded-full bg-sale text-white opacity-0 transition group-hover:opacity-100"
                  >
                    <TrashIcon size={11} />
                  </button>
                </div>
              ))}

              <label className="grid size-[72px] cursor-pointer place-items-center rounded-lg border border-dashed border-line bg-surface text-subtle transition hover:border-primary/40 hover:text-primary">
                <span className="flex flex-col items-center gap-1 text-[9px]">
                  <UploadIcon size={18} />
                  افزودن
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={addImages}
                  className="sr-only"
                />
              </label>
            </div>
            <p className="mt-2 flex items-center gap-1 text-[9px] text-subtle">
              <ImageIcon size={12} />
              تصویر اصلی، اولین تصویر است. فرمت‌های JPG و PNG تا ۲ مگابایت.
            </p>
          </AdminCard>

          <AdminCard className="p-4">
            <div className="flex items-center justify-between gap-2 border-b border-line-soft pb-2.5">
              <h2 className="text-xs font-bold text-ink">مشخصات محصول</h2>
              <button
                type="button"
                onClick={() => addRow(setSpecs)}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-primary-ghost px-2 text-[9px] font-medium text-primary"
              >
                <PlusIcon size={11} />
                افزودن مشخصه
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {specs.map((row) => (
                <div key={row.id} className="flex items-center gap-2">
                  <input
                    value={row.key}
                    onChange={(event) =>
                      updateRow(setSpecs, row.id, "key", event.target.value)
                    }
                    placeholder="عنوان مشخصه"
                    className="h-8 w-32 rounded-lg border border-line px-2 text-[10px] outline-none focus:border-primary/40"
                  />
                  <input
                    value={row.value}
                    onChange={(event) =>
                      updateRow(setSpecs, row.id, "value", event.target.value)
                    }
                    placeholder="مقدار"
                    className="h-8 flex-1 rounded-lg border border-line px-2 text-[10px] outline-none focus:border-primary/40"
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(setSpecs, row.id)}
                    aria-label="حذف مشخصه"
                    className="grid size-8 place-items-center rounded-lg text-sale transition hover:bg-sale-soft"
                  >
                    <TrashIcon size={13} />
                  </button>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard className="p-4">
            <div className="flex items-center justify-between gap-2 border-b border-line-soft pb-2.5">
              <h2 className="text-xs font-bold text-ink">ویژگی محصول</h2>
              <button
                type="button"
                onClick={() => addRow(setFeatures)}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-primary-ghost px-2 text-[9px] font-medium text-primary"
              >
                <PlusIcon size={11} />
                افزودن ویژگی
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {features.map((row) => (
                <div key={row.id} className="flex items-center gap-2">
                  <input
                    value={row.key}
                    onChange={(event) =>
                      updateRow(setFeatures, row.id, "key", event.target.value)
                    }
                    placeholder="عنوان ویژگی"
                    className="h-8 w-32 rounded-lg border border-line px-2 text-[10px] outline-none focus:border-primary/40"
                  />
                  <input
                    value={row.value}
                    onChange={(event) =>
                      updateRow(
                        setFeatures,
                        row.id,
                        "value",
                        event.target.value,
                      )
                    }
                    placeholder="مقدار"
                    className="h-8 flex-1 rounded-lg border border-line px-2 text-[10px] outline-none focus:border-primary/40"
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(setFeatures, row.id)}
                    aria-label="حذف ویژگی"
                    className="grid size-8 place-items-center rounded-lg text-sale transition hover:bg-sale-soft"
                  >
                    <TrashIcon size={13} />
                  </button>
                </div>
              ))}
            </div>
          </AdminCard>

          <button
            type="submit"
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-semibold text-white transition hover:bg-primary-hover"
          >
            <CheckIcon size={15} />
            {product ? "ذخیره تغییرات" : "ایجاد محصول"}
          </button>
        </div>
      </form>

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
