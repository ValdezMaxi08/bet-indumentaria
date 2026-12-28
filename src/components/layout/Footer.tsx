import Link from "next/link";
import { storeConfig } from "@/config/store";
import { buildGeneralWhatsAppUrl } from "@/lib/format";
import {
  ClockIcon,
  ExternalLinkIcon,
  InstagramIcon,
  MapPinIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";

export function Footer() {
  const whatsappUrl = buildGeneralWhatsAppUrl();

  return (
    <footer className="border-t border-stone-200 bg-[#FAF9F6] text-stone-600">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Identidad y redes */}
          <div>
            <Link
              href="/"
              aria-label={storeConfig.name}
              className="inline-flex items-baseline gap-2 text-[#18181B]"
            >
              <span className="font-display text-xl font-bold tracking-tight">
                {storeConfig.brandPrimary}
              </span>
              <span className="text-[10px] font-medium tracking-[0.22em] text-stone-600 uppercase">
                {storeConfig.brandSecondary}
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              {storeConfig.tagline}. Elegí tus prendas desde el celular, reservá
              tu talle por WhatsApp y probátelas sin compromiso en nuestro local.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={storeConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] transition-[background-color,border-color,transform] duration-200 hover:border-stone-400 hover:bg-stone-50 active:scale-[0.98]"
              >
                <InstagramIcon className="h-4 w-4 text-stone-700" />
                <span>{storeConfig.instagramHandle}</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#18181B] transition-[background-color,border-color,transform] duration-200 hover:border-stone-400 hover:bg-stone-50 active:scale-[0.98]"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#16A34A]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Dirección y horarios */}
          <div>
            <h2 className="font-display text-xs font-semibold tracking-wider text-[#18181B] uppercase">
              Local físico
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-stone-600">
              <li className="flex items-start gap-2.5">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#18181B]" />
                <div>
                  <p className="font-medium text-[#18181B]">
                    {storeConfig.address}
                  </p>
                  <a
                    href={storeConfig.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#18181B] underline underline-offset-4 hover:text-stone-600"
                  >
                    <span>Ver cómo llegar en Google Maps</span>
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#18181B]" />
                <div>
                  <p className="font-medium text-[#18181B]">
                    Horarios de atención
                  </p>
                  {storeConfig.hoursDetail.map((line) => (
                    <p key={line} className="text-xs text-stone-600">
                      {line}
                    </p>
                  ))}
                </div>
              </li>
            </ul>
          </div>

          {/* Medios de pago y secciones */}
          <div>
            <h2 className="font-display text-xs font-semibold tracking-wider text-[#18181B] uppercase">
              Medios de pago
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-stone-600">
              {storeConfig.paymentMethods.summaryList.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#18181B]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-stone-200 pt-4 text-xs font-medium text-stone-600">
              <Link
                href="/catalogo?section=mujer"
                className="hover:text-[#18181B]"
              >
                Mujer
              </Link>
              <Link
                href="/catalogo?section=hombre"
                className="hover:text-[#18181B]"
              >
                Hombre
              </Link>
              <Link
                href="/catalogo?section=ninos"
                className="hover:text-[#18181B]"
              >
                Niños
              </Link>
              <Link href="/catalogo" className="hover:text-[#18181B]">
                Todo el catálogo
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-stone-200 pt-6 text-center text-xs text-stone-500 sm:flex sm:items-center sm:justify-between sm:text-left">
          <p>
            {storeConfig.name} · {storeConfig.shortAddress}
          </p>
          <p className="mt-2 sm:mt-0">
            Precios expresados en pesos argentinos (ARS) · Sujetos a
            disponibilidad en local
          </p>
        </div>
      </div>
    </footer>
  );
}
