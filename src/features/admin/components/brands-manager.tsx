"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AdminCard,
  AdminPageHeader,
  AdminPagination,
  StatusBadge,
  TableScroll,
} from "@/features/admin/components/ui";
import {
  EditIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "@/shared/components/ui/icons";
import { formatNumber } from "@/shared/lib/format";
import type { AdminBrand } from "../admin.types";

export function BrandsManager({ brands }: { brands: AdminBrand[] }) {
  const [rows, setRows] = useState(brands);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<"active" | "hidden">("active");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter(
      (row) =>
        !needle || `${row.title} ${row.slug}`.toLowerCase().includes(needle),
    );
  }, [rows, query]);

  function resetForm() {
    setTitle("");
    setSlug("");
    setStatus("active");
    setEditingId(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    if (editingId) {
      setRows((current) =>
        current.map((row) =>
          row.id === editingId
            ? { ...row, title, slug: slug || row.slug, status }
            : row,
        ),
      );
      setToast("برند ویرایش شد");
    } else {
      setRows((current) => [
        {
          id: `BR-${String(current.length + 1).padStart(2, "0")}`,
          title,
          slug: slug || `brand-${current.length + 1}`,
          products: 0,
          status,
        },
        ...current,
      ]);
      setToast("برند جدید ایجاد شد");
    }

    resetForm();
  }

  function edit(row: AdminBrand) {
    setEditingId(row.id);
    setTitle(row.title);
    setSlug(row.slug);
    setStatus(row.status);
  }

  function remove(id: string) {
    setRows((current) => current.filter((row) => row.id !== id));
    setToast("برند حذف شد");
  }

  return (
    <>
      <AdminPageHeader
        title="برندها"
        description="برندهای محصولات فروشگاه را اضافه و مدیریت کنید."
        actions={
          <span className="rounded-lg bg-white px-3 py-2 text-[10px] text-subtle">
            {formatNumber(rows.length)} برند
          </span>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[330px_minmax(0,1fr)] xl:items-start">
        <AdminCard className="p-4">
          <h2 className="border-b border-line-soft pb-2.5 text-xs font-bold text-ink">
            {editingId ? "ویرایش برند" : "افزودن برند جدید"}
          </h2>
          <form onSubmit={submit} className="mt-3 space-y-2.5">
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="brand-title"
              >
                نام برند
              </label>
              <input
                id="brand-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
                placeholder="مثلاً Royal Canin"
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="brand-slug"
              >
                نامک (slug)
              </label>
              <input
                id="brand-slug"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                dir="ltr"
                placeholder="royal-canin"
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="brand-status"
              >
                وضعیت
              </label>
              <select
                id="brand-status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as "active" | "hidden")
                }
                className="h-9 w-full rounded-lg border border-line bg-white px-3 text-[11px] text-ink outline-none"
              >
                <option value="active">فعال</option>
                <option value="hidden">پنهان</option>
              </select>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-primary text-[11px] font-semibold text-white transition hover:bg-primary-hover"
              >
                <PlusIcon size={13} />
                {editingId ? "ذخیره تغییرات" : "افزودن برند"}
              </button>
              {editingId ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-9 rounded-lg border border-line px-3 text-[10px] text-muted"
                >
                  لغو
                </button>
              ) : null}
            </div>
          </form>
        </AdminCard>

        <AdminCard className="overflow-hidden">
          <div className="border-b border-line-soft p-3">
            <div className="relative max-w-sm">
              <SearchIcon
                size={15}
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-subtle"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="جستجوی برند..."
                className="h-9 w-full rounded-lg border border-line bg-surface pe-9 ps-3 text-[11px] outline-none focus:border-primary/40 focus:bg-white"
              />
            </div>
          </div>

          <TableScroll>
            <table className="w-full min-w-[520px] text-right text-[11px]">
              <thead className="bg-surface text-[10px] text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-medium">نام برند</th>
                  <th className="px-3 py-2.5 font-medium">نامک</th>
                  <th className="px-3 py-2.5 font-medium">محصولات</th>
                  <th className="px-3 py-2.5 font-medium">وضعیت</th>
                  <th className="px-3 py-2.5 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-surface/60">
                    <td className="px-4 py-2.5 font-medium text-ink">
                      {row.title}
                    </td>
                    <td
                      className="px-3 py-2.5 text-[10px] text-subtle"
                      dir="ltr"
                    >
                      {row.slug}
                    </td>
                    <td className="px-3 py-2.5 text-muted">
                      {formatNumber(row.products)}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge
                        label={row.status === "active" ? "فعال" : "پنهان"}
                        tone={row.status === "active" ? "success" : "neutral"}
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => edit(row)}
                          aria-label={`ویرایش ${row.title}`}
                          className="grid size-7 place-items-center rounded-md text-muted hover:bg-primary-ghost hover:text-primary"
                        >
                          <EditIcon size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(row.id)}
                          aria-label={`حذف ${row.title}`}
                          className="grid size-7 place-items-center rounded-md text-muted hover:bg-sale-soft hover:text-sale"
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>

          <AdminPagination current={filtered.length} total={rows.length} />
        </AdminCard>
      </div>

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
