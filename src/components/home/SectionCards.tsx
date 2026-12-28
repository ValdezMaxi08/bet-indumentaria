import Image from "next/image";
import Link from "next/link";
import { PRODUCT_SECTIONS, type ProductSection } from "@/types/product";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

const SECTION_IMAGES: Record<ProductSection, string> = {
  mujer: "/images/sections/mujer.jpg",
  hombre: "/images/sections/hombre.jpg",
  ninos: "/images/sections/ninos.jpg",
};

export function SectionCards() {
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RevealOnScroll>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
                Elegí por sección
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
                Indumentaria para toda la familia
              </h2>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            {PRODUCT_SECTIONS.map((section) => (
              <Link
                key={section.value}
                href={`/catalogo?section=${section.value}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF9F6] transition-[border-color,transform] duration-200 hover:border-[#18181B] active:scale-[0.98]"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100">
                  <Image
                    src={SECTION_IMAGES[section.value]}
                    alt={`Sección ${section.label}`}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 bg-white p-4 sm:p-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#18181B]">
                      {section.label}
                    </h3>
                    <p className="mt-0.5 text-xs text-stone-600">
                      {section.description}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-white transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRightIcon className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
