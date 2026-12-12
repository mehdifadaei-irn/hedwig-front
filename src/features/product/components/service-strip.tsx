import {
  CreditCardIcon,
  HeadphonesIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "@/shared/components/ui/icons";

const services = [
  {
    title: "تحویل درب منزل",
    description: "ارسال سریع به سراسر ایران",
    icon: TruckIcon,
  },
  {
    title: "ضمانت اصالت کالا",
    description: "تضمین اورجینال بودن محصول",
    icon: ShieldCheckIcon,
  },
  {
    title: "پرداخت امن",
    description: "درگاه پرداخت معتبر",
    icon: CreditCardIcon,
  },
  {
    title: "پشتیبانی ۲۴ ساعته",
    description: "همراه شما در انتخاب محصول",
    icon: HeadphonesIcon,
  },
];

export function ServiceStrip() {
  return (
    <section
      aria-label="خدمات فروشگاه"
      className="card-surface mt-4 grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 sm:gap-0 sm:p-0"
    >
      {services.map((service, index) => {
        const ServiceIcon = service.icon;
        return (
          <div
            key={service.title}
            className={`flex items-center gap-2.5 sm:justify-center sm:px-4 sm:py-5 ${
              index < services.length - 1
                ? "sm:border-e sm:border-line-soft"
                : ""
            }`}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-ghost text-primary">
              <ServiceIcon size={22} />
            </span>
            <div>
              <p className="text-[11px] font-semibold text-ink">
                {service.title}
              </p>
              <p className="mt-0.5 hidden text-[10px] text-subtle sm:block">
                {service.description}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
