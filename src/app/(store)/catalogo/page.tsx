import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getAllProducts } from "@/lib/products";
import {
  isValidSection,
  isValidSort,
  type ProductFilterParams,
} from "@/types/product";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import CatalogLoading from "@/app/(store)/catalogo/loading";

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Explorá todas las prendas de Mujer, Hombre y Niños. Filtrá por sección, categoría, talle y precio, y reservá tu talle por WhatsApp.",
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function readParam(
  params: RawSearchParams,
  key: string,
): string | undefined {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

async function CatalogContent({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  await connection();
  const [products, resolved] = await Promise.all([
    getAllProducts(),
    searchParams,
  ]);

  const rawSection = readParam(resolved, "section");
  const rawCategory = readParam(resolved, "category");
  const rawSort = readParam(resolved, "sort");
  const rawSize = readParam(resolved, "size");
  const rawQ = readParam(resolved, "q");

  const initialFilters: ProductFilterParams = {
    section: isValidSection(rawSection) ? rawSection : undefined,
    category: rawCategory?.trim().toLowerCase() || undefined,
    sort: isValidSort(rawSort) ? rawSort : "featured",
    size: rawSize?.trim() || undefined,
    q: rawQ?.trim() || undefined,
  };

  const filterKey = [
    initialFilters.section ?? "",
    initialFilters.category ?? "",
    initialFilters.size ?? "",
    initialFilters.sort ?? "featured",
    initialFilters.q ?? "",
  ].join("|");

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <CatalogBrowser
        key={filterKey}
        products={products}
        initialFilters={initialFilters}
      />
    </section>
  );
}

export default function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<CatalogLoading />}>
      <CatalogContent searchParams={searchParams} />
    </Suspense>
  );
}
