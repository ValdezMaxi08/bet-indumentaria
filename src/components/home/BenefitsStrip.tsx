import { storeConfig } from "@/config/store";
import { BanknoteIcon, ClockIcon, StoreIcon } from "@/components/ui/Icons";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export function BenefitsStrip() {
  const { cashOrTransfer, storePickup, schedule } = storeConfig.paymentMethods;

  const items = [
    {
      icon: BanknoteIcon,
      title: cashOrTransfer.title,
      description: cashOrTransfer.description,
    },
    {
      icon: StoreIcon,
      title: storePickup.title,
      description: storePickup.description,
    },
    {
      icon: ClockIcon,
      title: schedule.title,
      description: schedule.description,
    },
  ];

  return (
    <section
      aria-label="Medios de pago y beneficios del local"
      className="border-y border-stone-200 bg-[#FAF9F6]"
    >
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <RevealOnScroll className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-xl border border-stone-200 bg-white p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FAF9F6] text-[#18181B] ring-1 ring-stone-200">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[#18181B]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </RevealOnScroll>
      </div>
    </section>
  );
}
