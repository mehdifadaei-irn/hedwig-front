"use client";

import { useState } from "react";
import { StatusBadge } from "@/features/admin/components/ui";
import { CheckIcon } from "@/shared/components/ui/icons";
import { orderStatusMeta } from "../admin.constants";
import type { AdminOrderStatus } from "../admin.types";

export function OrderStatusControl({
  initialStatus,
}: {
  initialStatus: AdminOrderStatus;
}) {
  const [status, setStatus] = useState<AdminOrderStatus>(initialStatus);
  const [saved, setSaved] = useState(false);
  const meta = orderStatusMeta[status];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge label={meta.label} tone={meta.tone} />
      <select
        value={status}
        onChange={(event) => {
          setStatus(event.target.value as AdminOrderStatus);
          setSaved(false);
        }}
        aria-label="تغییر وضعیت سفارش"
        className="h-8 rounded-lg border border-line bg-white px-2 text-[10px] text-ink outline-none"
      >
        {Object.entries(orderStatusMeta).map(([value, item]) => (
          <option key={value} value={value}>
            {item.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={() => setSaved(true)}
        className="inline-flex h-8 items-center gap-1 rounded-lg bg-primary px-3 text-[10px] font-semibold text-white transition hover:bg-primary-hover"
      >
        <CheckIcon size={13} />
        ذخیره وضعیت
      </button>
      {saved ? (
        <span className="text-[10px] text-success">وضعیت ذخیره شد</span>
      ) : null}
    </div>
  );
}
