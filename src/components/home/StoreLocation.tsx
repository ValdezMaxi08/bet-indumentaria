import Image from "next/image";
import { storeConfig } from "@/config/store";
import { buildGeneralWhatsAppUrl } from "@/lib/format";
import {
  ClockIcon,
  ExternalLinkIcon,
  MapPinIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export function StoreLocation() {
  const whatsappUrl = buildGeneralWhatsAppUrl();

  return (
    <section
      id="local"
      className="scroll-mt-24 border-t border-stone-200 bg-[#FAF9F6] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RevealOnScroll className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative aspect-[4/3] w-full bg-stone-100 lg:col-span-6 lg:aspect-auto lg:min-h-[380px]">
              <Image
                src="/images/local-fisico.jpg"
                alt={`Interior del local físico de ${storeConfig.name} con probadores y estanterías`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
            </div>

            <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-6 lg:p-10">
              <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
                Atención presencial
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
                Visitá nuestro local
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                Te esperamos para que veas las telas, pruebes los talles sin
                compromiso y recibas asesoramiento personalizado. También podés
                escribirnos antes por WhatsApp para apartar tu prenda.
              </p>

              <dl className="mt-6 space-y-4 border-y border-stone-200/80 py-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#18181B]" />
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
                      Dirección
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#18181B]">
                      {storeConfig.address}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#18181B]" />
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
                      Horarios de atención
                    </dt>
                    {storeConfig.hoursDetail.map((line) => (
                      <dd
                        key={line}
                        className="mt-0.5 font-medium text-[#18181B]"
                      >
                        {line}
                      </dd>
                    ))}
                  </div>
                </div>
              </dl>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={storeConfig.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#18181B] px-5 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-stone-800 active:scale-[0.98]"
                >
                  <span>Cómo llegar en Google Maps</span>
                  <ExternalLinkIcon className="h-4 w-4 shrink-0" />
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-[#15803D] active:scale-[0.98]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>Escribir por WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
