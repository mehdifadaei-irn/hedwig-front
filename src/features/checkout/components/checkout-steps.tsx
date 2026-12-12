import Link from "next/link";
import {
  BagIcon,
  ClipboardIcon,
  CreditCardIcon,
  MapPinIcon,
} from "@/shared/components/ui/icons";

const steps = [
  { id: 1, label: "سبد خرید", href: "/cart", icon: BagIcon },
  { id: 2, label: "آدرس و ارسال", href: "/checkout", icon: MapPinIcon },
  { id: 3, label: "پرداخت", href: "/checkout/payment", icon: CreditCardIcon },
  { id: 4, label: "فاکتور", href: "#", icon: ClipboardIcon },
];

export function CheckoutSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <nav aria-label="مراحل خرید">
      <ol className="flex items-start justify-between gap-1">
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          const done = step.id < current;
          const active = step.id === current;
          const clickable = step.id <= current;

          return (
            <li
              key={step.id}
              className="relative flex flex-1 flex-col items-center gap-1.5"
              aria-current={active ? "step" : undefined}
            >
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className={`absolute end-1/2 top-4 -z-10 h-px w-full ${
                    done || active ? "bg-primary" : "bg-line"
                  }`}
                />
              ) : null}

              {clickable ? (
                <Link
                  href={step.href}
                  className={`grid size-9 place-items-center rounded-full border-2 bg-white transition ${
                    active
                      ? "border-primary text-primary"
                      : done
                        ? "border-primary text-primary"
                        : "border-line text-subtle"
                  }`}
                  aria-label={step.label}
                >
                  <StepIcon size={18} />
                </Link>
              ) : (
                <span className="grid size-9 place-items-center rounded-full border-2 border-line bg-white text-subtle">
                  <StepIcon size={18} />
                </span>
              )}

              <span
                className={`text-center text-[10px] sm:text-[11px] ${
                  active || done ? "font-semibold text-primary" : "text-subtle"
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
