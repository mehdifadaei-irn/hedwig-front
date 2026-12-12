import Link from "next/link";
import { ScooterIcon } from "@/shared/components/ui/icons";

export function DeliveryBanner() {
  return (
    <section aria-labelledby="delivery-heading">
      <Link
        href="/products"
        className="group relative flex min-h-[132px] items-center justify-between gap-4 overflow-hidden rounded-xl bg-gradient-to-l from-[#e8879a] via-[#d95c78] to-[#c94866] px-5 py-4 text-white sm:px-8"
      >
        <div
          className="pointer-events-none absolute -top-16 start-1/3 size-48 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 end-10 size-48 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <h2
            id="delivery-heading"
            className="text-lg font-bold leading-7 sm:text-2xl sm:leading-9"
          >
            ارسال فوری در ساعت کاری
          </h2>
          <p className="mt-1 text-xs text-white/90 sm:text-sm">
            تحویل ۲ ساعته در شهر تهران
          </p>
          <span className="mt-2 inline-flex h-8 items-center rounded-full bg-white px-4 text-[11px] font-bold text-[#c94866] transition group-hover:bg-[#fff4f6]">
            همین حالا سفارش دهید
          </span>
        </div>

        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <div className="hidden h-10 w-10 -rotate-6 rounded-full border border-dashed border-white/50 sm:block" />
          <div className="grid size-20 place-items-center rounded-full bg-white/15 backdrop-blur-sm sm:size-24">
            <ScooterIcon size={52} className="text-white" />
          </div>
          <div className="hidden flex-col gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-0.5 w-6 rounded bg-white/60" />
            <span className="h-0.5 w-4 rounded bg-white/40" />
            <span className="h-0.5 w-5 rounded bg-white/30" />
          </div>
        </div>
      </Link>
    </section>
  );
}
