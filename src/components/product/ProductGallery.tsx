"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlaceholderIcon } from "@/components/ui/Icons";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const safeIndex = selectedIndex < images.length ? selectedIndex : 0;
  const activeImage = images[safeIndex];

  if (!activeImage) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-3 rounded-2xl bg-stone-100 text-stone-400">
        <ImagePlaceholderIcon className="h-12 w-12" />
        <p className="text-sm font-medium text-stone-500">
          Foto disponible próximamente
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-stone-100">
        <Image
          src={activeImage}
          alt={`${productName} — vista ${safeIndex + 1}`}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-center"
        />
      </div>

      {images.length > 1 && (
        <div
          role="list"
          aria-label="Vistas de la prenda"
          className="grid grid-cols-4 gap-2.5 sm:gap-3"
        >
          {images.map((img, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`Ver foto ${idx + 1} de ${productName}`}
                aria-pressed={isSelected}
                className={`relative aspect-[3/4] overflow-hidden rounded-lg bg-stone-100 transition-[opacity,transform] duration-150 active:scale-[0.98] ${
                  isSelected
                    ? "ring-2 ring-[#18181B] ring-offset-2"
                    : "border border-stone-200 opacity-80 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`${productName} miniatura ${idx + 1}`}
                  fill
                  sizes="(max-width: 1024px) 25vw, 12vw"
                  className="object-cover object-center"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
