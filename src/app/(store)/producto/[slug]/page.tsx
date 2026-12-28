import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { storeConfig } from "@/config/store";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import {
  formatPriceARS,
  getCashDiscountPercent,
  getCashDiscountPrice,
} from "@/lib/format";
import { getCategoryLabel, SECTION_LABELS } from "@/types/product";
import { ProductGallery } from "@/components/product/ProductGallery";
import { SizeSelectorWhatsApp } from "@/components/product/SizeSelectorWhatsApp";
import { ProductCard } from "@/components/ui/ProductCard";
import {
  BanknoteIcon,
  ClockIcon,
  MapPinIcon,
  StoreIcon,
} from "@/components/ui/Icons";
import ProductDetailLoading from "@/app/(store)/producto/[slug]/loading";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Prenda no encontrada",
    };
  }

  return {
    title: product.name,
    description: `${product.name} (${formatPriceARS(product.price)}) · ${product.description}`,
  };
}

async function ProductDetailContent({ params }: ProductPageProps) {
  await connection();
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product, 4);
  const cashDiscountPercent = getCashDiscountPercent();
  const cashPrice = getCashDiscountPrice(product.price);

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 sm:pt-10 md:pb-10">
        <nav
          aria-label="Ruta de navegación"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-stone-500"
        >
          <Link href="/" className="hover:text-[#18181B]">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/catalogo" className="hover:text-[#18181B]">
            Catálogo
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/catalogo?section=${product.section}`}
            className="hover:text-[#18181B]"
          >
            {SECTION_LABELS[product.section]}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#18181B]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <ProductGallery
              images={product.images}
              productName={product.name}
            />
          </div>

          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
              {SECTION_LABELS[product.section]} ·{" "}
              {getCategoryLabel(product.category)}
            </p>

            <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 border-b border-stone-200 pb-5">
              <p className="text-3xl font-bold tracking-tight text-[#18181B]">
                {formatPriceARS(product.price)}
              </p>
              {cashDiscountPercent > 0 && (
                <p className="mt-1.5 text-sm text-stone-600">
                  <span className="font-semibold text-[#18181B]">
                    {formatPriceARS(cashPrice)}
                  </span>{" "}
                  abonando en efectivo o transferencia ({cashDiscountPercent}%
                  OFF)
                </p>
              )}
            </div>

            {product.description && (
              <p className="mt-5 text-sm leading-relaxed whitespace-pre-line text-stone-600 sm:text-base">
                {product.description}
              </p>
            )}

            <SizeSelectorWhatsApp
              productName={product.name}
              price={product.price}
              sizes={product.sizes}
              inStock={product.inStock}
            />

            <div className="mt-8 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4 sm:p-5">
              <h2 className="text-xs font-semibold tracking-wider text-[#18181B] uppercase">
                Medios de pago y retiro en el local
              </h2>

              <ul className="mt-3.5 space-y-3 text-xs text-stone-600 sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <BanknoteIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#18181B]" />
                  <span>
                    <strong className="text-[#18181B]">
                      {storeConfig.paymentMethods.cashOrTransfer.title}:
                    </strong>{" "}
                    {storeConfig.paymentMethods.cashOrTransfer.description}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <StoreIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#18181B]" />
                  <span>
                    <strong className="text-[#18181B]">
                      {storeConfig.paymentMethods.storePickup.title}:
                    </strong>{" "}
                    {storeConfig.paymentMethods.storePickup.description}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#18181B]" />
                  <div>
                    <strong className="block text-[#18181B]">
                      Horarios de atención:
                    </strong>
                    {storeConfig.hoursDetail.map((line) => (
                      <span key={line} className="block text-stone-600">
                        {line}
                      </span>
                    ))}
                  </div>
                </li>
                <li className="flex items-start gap-2.5 border-t border-stone-200 pt-3">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#18181B]" />
                  <span>
                    {storeConfig.address} ·{" "}
                    <a
                      href={storeConfig.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#18181B] underline underline-offset-4 hover:text-stone-600"
                    >
                      Ver en Google Maps
                    </a>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-stone-200 pt-12">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-xl font-bold tracking-tight text-[#18181B] sm:text-2xl">
                También te puede interesar
              </h2>
              <Link
                href={`/catalogo?section=${product.section}`}
                className="text-xs font-semibold text-[#18181B] underline underline-offset-4 hover:text-stone-600 sm:text-sm"
              >
                Ver más de {SECTION_LABELS[product.section]}
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductDetailLoading />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
