import { storeConfig } from "@/config/store";

/**
 * Formatea montos en pesos argentinos con formato claro y consistente entre SSR y cliente:
 * Ej.: 25000 -> "$ 25.000"
 */
export function formatPriceARS(amount: number): string {
  const rounded = Math.round(amount);
  const withDots = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `$ ${withDots}`;
}

/**
 * Devuelve el porcentaje de descuento opcional en efectivo/transferencia si fue configurado en store.ts.
 */
export function getCashDiscountPercent(): number {
  const configWithDiscount = storeConfig as { cashDiscountPercent?: number };
  return typeof configWithDiscount.cashDiscountPercent === "number" &&
    configWithDiscount.cashDiscountPercent > 0
    ? configWithDiscount.cashDiscountPercent
    : 0;
}

/**
 * Calcula el precio con descuento por efectivo/transferencia configurado en store.ts.
 */
export function getCashDiscountPrice(amount: number): number {
  const discountPercent = getCashDiscountPercent();
  const factor = 1 - discountPercent / 100;
  return Math.round(amount * factor);
}

/**
 * Construye una URL de WhatsApp oficial (https://wa.me/) con mensaje prearmado.
 */
export function buildWhatsAppUrl(message: string): string {
  const phone = storeConfig.whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Link de WhatsApp para consultas generales del local.
 */
export function buildGeneralWhatsAppUrl(): string {
  return buildWhatsAppUrl(storeConfig.whatsappDefaultMessage);
}

/**
 * Link de WhatsApp para consultar o reservar un talle específico de una prenda.
 */
export function buildProductWhatsAppUrl(params: {
  productName: string;
  size: string;
  price: number;
}): string {
  const formattedPrice = formatPriceARS(params.price);
  const message = `Hola! Quiero consultar o reservar para probar en el local: ${params.productName} en talle ${params.size} (${formattedPrice}).`;
  return buildWhatsAppUrl(message);
}

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

/**
 * Ordena talles mezclados de forma natural: alfabéticos (S..XXL), numéricos (4..48) y "Único".
 */
export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    if (a === "Único") return 1;
    if (b === "Único") return -1;

    const aAlpha = SIZE_ORDER.indexOf(a.toUpperCase());
    const bAlpha = SIZE_ORDER.indexOf(b.toUpperCase());

    if (aAlpha !== -1 && bAlpha !== -1) return aAlpha - bAlpha;
    if (aAlpha !== -1) return -1;
    if (bAlpha !== -1) return 1;

    const aNum = Number(a);
    const bNum = Number(b);
    if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) return aNum - bNum;

    return a.localeCompare(b, "es");
  });
}

