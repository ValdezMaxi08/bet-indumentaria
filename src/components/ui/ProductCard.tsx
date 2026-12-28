import Image from "next/image";
import Link from "next/link";
import { formatPriceARS, getCashDiscountPercent } from "@/lib/format";
import {
  getCategoryLabel,
  SECTION_LABELS,
  type Product,
} from "@/types/product";
import { ImagePlaceholderIcon } from "@/components/ui/Icons";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const mainImage = product.images[0];
  const secondaryImage = product.images.length > 1 ? product.images[1] : null;
  const cashDiscountPercent = getCashDiscountPercent();

  return (
    <article className="group flex flex-col">
      <Link
        href={`/producto/${product.slug}`}
        className="flex flex-1 flex-col focus:outline-none"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-stone-100">
          {mainImage ? (
            <>
              <Image
                src={mainImage}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 72vw, (max-width: 1024px) 33vw, 25vw"
                className={
                  secondaryImage
                    ? "object-cover object-center"
                    : "object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                }
              />
              {secondaryImage && (
                <Image
                  src={secondaryImage}
                  alt={`${product.name} — vista alternativa`}
                  fill
                  sizes="(max-width: 640px) 72vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover object-center opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-stone-400">
              <ImagePlaceholderIcon className="h-9 w-9" />
              <span className="text-xs font-medium">Sin foto</span>
            </div>
          )}

          {!product.inStock && (
            <span className="absolute top-2.5 left-2.5 z-10 rounded-md bg-[#18181B]/90 px-2.5 py-1 text-[11px] font-medium tracking-wide text-stone-50">
              Sin stock
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-1 flex-col">
          <p className="text-[11px] font-medium tracking-wider text-stone-500 uppercase">
            {SECTION_LABELS[product.section]} ·{" "}
            {getCategoryLabel(product.category)}
          </p>

          <h3 className="mt-1 line-clamp-2 text-sm font-medium text-[#18181B] transition-colors group-hover:text-stone-600 sm:text-base">
            {product.name}
          </h3>

          <div className="mt-auto pt-2">
            <p className="text-base font-bold text-[#18181B] sm:text-lg">
              {formatPriceARS(product.price)}
            </p>
            {cashDiscountPercent > 0 && (
              <p className="mt-0.5 text-xs text-stone-500">
                {cashDiscountPercent}% OFF en efectivo o transf.
              </p>
            )}
            {product.sizes.length > 0 && (
              <p className="mt-1.5 text-[11px] text-stone-500">
                Talles: {product.sizes.join(" · ")}
              </p>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
