import Link from "next/link";
import { storeConfig } from "@/config/store";
import { buildGeneralWhatsAppUrl } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/Icons";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/#local", label: "Ubicación" },
] as const;

/**
 * Header fijo Server Component sin backdrop-blur ni librerías de animación,
 * con logo tipográfico limpio de BET Indumentaria y botón de WhatsApp sobrio.
 */
export function Header() {
  const whatsappUrl = buildGeneralWhatsAppUrl();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-6">
        <Link
          href="/"
          aria-label={storeConfig.name}
          className="inline-flex items-baseline gap-2 text-[#18181B] transition-opacity hover:opacity-80 sm:gap-2.5"
        >
          <span className="font-display text-xl leading-none font-bold tracking-tight sm:text-2xl">
            {storeConfig.brandPrimary}
          </span>
          <span className="text-[10px] leading-none font-medium tracking-[0.22em] text-stone-600 uppercase sm:text-[11px]">
            {storeConfig.brandSecondary}
          </span>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-stone-600 transition-colors hover:text-[#18181B]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-[#18181B] transition-[background-color,border-color,transform] duration-200 hover:border-stone-400 hover:bg-stone-50 active:scale-[0.98] sm:px-3.5 sm:text-sm"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#16A34A]" />
          <span>WhatsApp</span>
        </a>
      </div>

      {/* Navegación móvil de acceso inmediato en un toque (0 JS en cliente) */}
      <nav
        aria-label="Navegación móvil"
        className="border-t border-stone-200/80 bg-[#FAF9F6] md:hidden"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-around px-2">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex-1 py-2.5 text-center text-xs font-medium text-stone-600 transition-colors hover:text-[#18181B]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
