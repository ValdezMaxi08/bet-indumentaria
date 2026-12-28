import Image from "next/image";
import Link from "next/link";
import { storeConfig } from "@/config/store";
import { ArrowRightIcon } from "@/components/ui/Icons";

/**
 * Hero principal de la portada.
 * Única imagen del sitio con `priority` para lograr el menor LCP posible en móviles.
 */
export function HeroSection() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:py-14">
        <div className="lg:col-span-6">
          <p className="inline-block rounded-full border border-stone-200 bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-stone-700">
            Local físico en {storeConfig.neighborhood} · Probá sin compromiso
          </p>

          <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
            Prendas cómodas, precios claros y atención en nuestro local.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-stone-600 sm:text-lg">
            Mirá el catálogo de Mujer, Hombre y Niños desde el celular, reservá
            tu talle por WhatsApp y acercate a probar sin compromiso.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/catalogo"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#18181B] px-6 py-3.5 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-stone-800 active:scale-[0.98]"
            >
              <span>Ver catálogo</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>

            <Link
              href="/#local"
              className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#18181B] transition-[border-color,background-color,transform] duration-200 hover:border-[#18181B] hover:bg-stone-50 active:scale-[0.98]"
            >
              Visitá nuestro local
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-stone-100 sm:aspect-[4/3]">
            <Image
              src="/images/hero-tienda.jpg"
              alt={`Interior luminoso de ${storeConfig.name} con percheros de indumentaria`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
