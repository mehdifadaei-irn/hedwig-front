"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  addAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
  updateAddressAction,
} from "@/features/account/account.actions";
import type {
  AccountAddress,
  AddressInput,
} from "@/features/account/account.types";
import { provinces } from "@/features/checkout";
import {
  CheckIcon,
  EditIcon,
  MapPinIcon,
  PlusIcon,
  TrashIcon,
} from "@/shared/components/ui/icons";
import { formatNumber } from "@/shared/lib/format";

const emptyForm: AddressInput = {
  title: "",
  recipient: "",
  phone: "",
  province: "تهران",
  city: "",
  postalCode: "",
  address: "",
  isDefault: false,
};

export function AddressManager({ addresses }: { addresses: AccountAddress[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressInput>(emptyForm);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  function openNew() {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  }

  function openEdit(address: AccountAddress) {
    setEditingId(address.id);
    setForm({
      title: address.title,
      recipient: address.recipient,
      phone: address.phone,
      province: address.province,
      city: address.city,
      postalCode: address.postalCode,
      address: address.address,
      isDefault: address.isDefault,
    });
    setFormOpen(true);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = editingId
        ? await updateAddressAction(editingId, form)
        : await addAddressAction(form);
      setToast(result.message);
      if (result.ok) {
        setFormOpen(false);
        setEditingId(null);
        setForm(emptyForm);
        router.refresh();
      }
    });
  }

  function remove(id: string) {
    if (!window.confirm("آدرس حذف شود؟")) return;
    startTransition(async () => {
      const result = await deleteAddressAction(id);
      setToast(result.message);
      if (result.ok) router.refresh();
    });
  }

  function makeDefault(id: string) {
    startTransition(async () => {
      const result = await setDefaultAddressAction(id);
      setToast(result.message);
      if (result.ok) router.refresh();
    });
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-muted">
          {formatNumber(addresses.length)} آدرس ثبت شده
        </p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-[11px] font-semibold text-white transition hover:bg-primary-hover"
        >
          <PlusIcon size={15} />
          افزودن آدرس جدید
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {addresses.map((address) => (
          <article
            key={address.id}
            className={`card-surface relative p-4 ${
              address.isDefault ? "border-primary/40" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-lg bg-primary-ghost text-primary">
                  <MapPinIcon size={18} />
                </span>
                <div>
                  <p className="text-xs font-bold text-ink">{address.title}</p>
                  {address.isDefault ? (
                    <span className="mt-0.5 inline-block rounded-full bg-success-soft px-2 py-0.5 text-[9px] font-medium text-success">
                      آدرس پیش‌فرض
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <p className="mt-3 text-[11px] leading-6 text-muted">
              {address.recipient} · {address.phone}
            </p>
            <p className="mt-1 text-[10px] leading-5 text-subtle">
              {address.province}، {address.city}، {address.address} — کد پستی:{" "}
              {address.postalCode}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line-soft pt-2.5">
              <button
                type="button"
                onClick={() => openEdit(address)}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-surface px-2 text-[9px] text-muted transition hover:bg-primary-ghost hover:text-primary"
              >
                <EditIcon size={11} />
                ویرایش
              </button>
              {!address.isDefault ? (
                <button
                  type="button"
                  onClick={() => makeDefault(address.id)}
                  disabled={pending}
                  className="inline-flex h-7 items-center gap-1 rounded-md bg-surface px-2 text-[9px] text-muted transition hover:bg-success-soft hover:text-success disabled:opacity-50"
                >
                  <CheckIcon size={11} />
                  پیش‌فرض
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => remove(address.id)}
                disabled={pending}
                className="ms-auto inline-flex h-7 items-center gap-1 rounded-md px-2 text-[9px] text-sale transition hover:bg-sale-soft disabled:opacity-50"
              >
                <TrashIcon size={11} />
                حذف
              </button>
            </div>
          </article>
        ))}
      </div>

      {formOpen ? (
        <section className="card-surface mt-4 p-4">
          <div className="flex items-center justify-between gap-2 border-b border-line-soft pb-2.5">
            <h2 className="text-xs font-bold text-ink">
              {editingId ? "ویرایش آدرس" : "افزودن آدرس جدید"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-[10px] text-muted"
            >
              بستن
            </button>
          </div>

          <form onSubmit={submit} className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="addr-title"
              >
                عنوان آدرس
              </label>
              <input
                id="addr-title"
                required
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="خانه، محل کار..."
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="addr-recipient"
              >
                نام گیرنده
              </label>
              <input
                id="addr-recipient"
                required
                value={form.recipient}
                onChange={(event) =>
                  setForm({ ...form, recipient: event.target.value })
                }
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="addr-phone"
              >
                شماره تماس
              </label>
              <input
                id="addr-phone"
                required
                dir="ltr"
                value={form.phone}
                onChange={(event) =>
                  setForm({ ...form, phone: event.target.value })
                }
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="addr-province"
              >
                استان
              </label>
              <select
                id="addr-province"
                value={form.province}
                onChange={(event) =>
                  setForm({ ...form, province: event.target.value })
                }
                className="h-9 w-full rounded-lg border border-line bg-white px-2 text-[11px] outline-none"
              >
                {provinces.map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="addr-city"
              >
                شهر
              </label>
              <input
                id="addr-city"
                required
                value={form.city}
                onChange={(event) =>
                  setForm({ ...form, city: event.target.value })
                }
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div>
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="addr-postal"
              >
                کد پستی
              </label>
              <input
                id="addr-postal"
                required
                dir="ltr"
                value={form.postalCode}
                onChange={(event) =>
                  setForm({ ...form, postalCode: event.target.value })
                }
                className="h-9 w-full rounded-lg border border-line px-3 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                className="mb-1 block text-[10px] text-muted"
                htmlFor="addr-line"
              >
                نشانی کامل
              </label>
              <textarea
                id="addr-line"
                required
                rows={3}
                value={form.address}
                onChange={(event) =>
                  setForm({ ...form, address: event.target.value })
                }
                className="w-full rounded-lg border border-line px-3 py-2 text-[11px] outline-none focus:border-primary/40"
              />
            </div>
            <label className="flex items-center gap-2 text-[10px] text-muted sm:col-span-2">
              <input
                type="checkbox"
                checked={Boolean(form.isDefault)}
                onChange={(event) =>
                  setForm({ ...form, isDefault: event.target.checked })
                }
                className="size-3.5 accent-[var(--color-primary)]"
              />
              این آدرس پیش‌فرض باشد
            </label>

            <div className="flex items-center gap-2 sm:col-span-2">
              <button
                type="submit"
                disabled={pending}
                className="inline-flex h-9 items-center gap-1 rounded-lg bg-primary px-4 text-[11px] font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50"
              >
                <CheckIcon size={14} />
                {pending ? "در حال ذخیره..." : "ذخیره آدرس"}
              </button>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="h-9 rounded-lg border border-line px-3 text-[10px] text-muted"
              >
                لغو
              </button>
            </div>
          </form>
        </section>
      ) : null}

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
