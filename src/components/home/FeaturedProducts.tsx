import Link from "next/link";
import type { Product } from "@/types/product";
import { buildGeneralWhatsAppUrl } from "@/lib/format";
import { ProductCard } from "@/components/ui/ProductCard";
import { ArrowRightIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

interface FeaturedProductsProps {
  products: Product[];
}

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  return (
    <section className="border-t border-stone-200 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RevealOnScroll>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
                Selección de temporada
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
                Prendas destacadas
              </h2>
            </div>

            <Link
              href="/catalogo"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#18181B] underline underline-offset-4 transition-colors hover:text-stone-600"
            >
              <span>Ver todo el catálogo</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          {products.length > 0 ? (
            <>
              {/* En móvil: carrusel deslizable nativo (scroll-snap) asomando la siguiente prenda; en md+: grilla */}
              <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-x-6 md:gap-y-8 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="w-[72vw] shrink-0 snap-start md:w-auto md:shrink"
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>

              <div className="mt-10 text-center">
                <Link
                  href="/catalogo"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#18181B] px-6 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-stone-800 active:scale-[0.98]"
                >
                  <span>Explorar todas las prendas</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </>
          ) : (
            <div className="mt-8 rounded-2xl border border-stone-200 bg-[#FAF9F6] px-6 py-12 text-center">
              <h3 className="font-display text-lg font-semibold text-[#18181B]">
                Estamos cargando las prendas destacadas
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
                Muy pronto vas a ver nuestra selección de temporada acá.
                Mientras tanto, podés mirar el catálogo completo o consultarnos
                por WhatsApp.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/catalogo"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-stone-800 active:scale-[0.98]"
                >
                  <span>Ir al catálogo</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <a
                  href={buildGeneralWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#18181B] transition-[background-color,border-color,transform] duration-200 hover:border-stone-400 hover:bg-stone-50 active:scale-[0.98]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#16A34A]" />
                  <span>Consultar por WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </RevealOnScroll>
      </div>
    </section>
  );
}
