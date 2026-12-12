import type { AccountTone } from "@/features/account/account.types";

const toneClasses: Record<AccountTone, string> = {
  warning: "bg-[#fff4d6] text-[#946200] border-[#f5d98a]",
  info: "bg-[#e8f1ff] text-[#1d53b0] border-[#c5d9ff]",
  primary: "bg-primary-ghost text-primary border-[#c9d5ff]",
  success: "bg-success-soft text-success border-[#b7ecc9]",
  danger: "bg-sale-soft text-sale border-[#ffc9c2]",
};

const dotClasses: Record<AccountTone, string> = {
  warning: "bg-[#d99a00]",
  info: "bg-[#1d53b0]",
  primary: "bg-primary",
  success: "bg-success",
  danger: "bg-sale",
};

export function AccountStatusBadge({
  label,
  tone = "primary",
}: {
  label: string;
  tone?: AccountTone;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${toneClasses[tone]}`}
    >
      <span className={`size-1.5 rounded-full ${dotClasses[tone]}`} />
      {label}
    </span>
  );
}
