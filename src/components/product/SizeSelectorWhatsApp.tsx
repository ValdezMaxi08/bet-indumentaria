"use client";

import { useRef, useState } from "react";
import {
  buildProductWhatsAppUrl,
  buildWhatsAppUrl,
  formatPriceARS,
} from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/Icons";

interface SizeSelectorWhatsAppProps {
  productName: string;
  price: number;
  sizes: string[];
  inStock: boolean;
}

export function SizeSelectorWhatsApp({
  productName,
  price,
  sizes,
  inStock,
}: SizeSelectorWhatsAppProps) {
  const sizeSectionRef = useRef<HTMLDivElement | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>(
    sizes.length === 1 ? sizes[0] : "",
  );
  const [showSizeHint, setShowSizeHint] = useState(false);

  const hasSizes = sizes.length > 0;
  const formattedPrice = formatPriceARS(price);

  const handleSizeClick = (size: string) => {
    setSelectedSize(size);
    setShowSizeHint(false);
  };

  const buildFallbackProductUrl = () => {
    return buildWhatsAppUrl(
      `Hola! Quiero consultar disponibilidad para probar en el local: ${productName} (${formattedPrice}).`,
    );
  };

  const handleWhatsAppAction = (scrollToSizesOnMissing = false) => {
    if (hasSizes && !selectedSize) {
      setShowSizeHint(true);
      if (scrollToSizesOnMissing) {
        sizeSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }
    const url = hasSizes
      ? buildProductWhatsAppUrl({
          productName,
          size: selectedSize,
          price,
        })
      : buildFallbackProductUrl();
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const directHref =
    inStock && (!hasSizes || selectedSize)
      ? hasSizes
        ? buildProductWhatsAppUrl({
            productName,
            size: selectedSize,
            price,
          })
        : buildFallbackProductUrl()
      : null;

  return (
    <>
      <div ref={sizeSectionRef} className="mt-6">
        {hasSizes && (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#18181B]">
                Talles disponibles
              </span>
              {selectedSize && (
                <span className="text-xs font-medium text-stone-600">
                  Seleccionado:{" "}
                  <strong className="text-[#18181B]">{selectedSize}</strong>
                </span>
              )}
            </div>

            <div
              role="radiogroup"
              aria-label="Seleccionar talle"
              className="mt-3 flex flex-wrap gap-2.5"
            >
              {sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={!inStock}
                    onClick={() => handleSizeClick(size)}
                    className={`min-h-[44px] min-w-[52px] rounded-lg border px-4 py-2 text-sm font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${
                      isSelected
                        ? "border-[#18181B] bg-[#18181B] text-white"
                        : "border-stone-300 bg-white text-[#18181B] hover:border-[#18181B]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {showSizeHint && (
              <p
                role="alert"
                className="mt-2.5 text-xs font-medium text-[#18181B]"
              >
                Elegí primero un talle para armar tu consulta por WhatsApp.
              </p>
            )}
          </>
        )}

        <div className="mt-6">
          {directHref ? (
            <a
              href={directHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#16A34A] px-6 py-4 text-center text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-[#15803D] active:scale-[0.98] sm:text-base"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              <span>Consultar o reservar talle por WhatsApp</span>
            </a>
          ) : (
            <button
              type="button"
              disabled={!inStock}
              onClick={() => handleWhatsAppAction(false)}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#16A34A] px-6 py-4 text-center text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-[#15803D] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              <span>
                {inStock
                  ? "Consultar o reservar talle por WhatsApp"
                  : "Sin stock momentáneamente"}
              </span>
            </button>
          )}

          <p className="mt-3 text-center text-xs leading-relaxed text-stone-600">
            Te podés probar sin compromiso en el local · Consultá también por
            envío local en el día
          </p>
        </div>
      </div>

      {/* Barra inferior fija en móvil: fondo sólido blanco (sin backdrop-blur), precio + WhatsApp siempre accesibles */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgba(24,24,27,0.06)] md:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-lg leading-tight font-bold text-[#18181B]">
              {formattedPrice}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-stone-500">
              {!inStock
                ? "Sin stock"
                : selectedSize
                  ? `Talle ${selectedSize}`
                  : hasSizes
                    ? "Elegí un talle"
                    : "Disponible en local"}
            </p>
          </div>

          {directHref ? (
            <a
              href={directHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-3 text-xs font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-[#15803D] active:scale-[0.98]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>Reservar por WhatsApp</span>
            </a>
          ) : (
            <button
              type="button"
              disabled={!inStock}
              onClick={() => handleWhatsAppAction(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-3 text-xs font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-[#15803D] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>{inStock ? "Reservar por WhatsApp" : "Sin stock"}</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
}
