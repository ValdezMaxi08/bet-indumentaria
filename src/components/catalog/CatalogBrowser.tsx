"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  getCategoryLabel,
  PRODUCT_CATEGORIES,
  PRODUCT_SECTIONS,
  SECTION_LABELS,
  type PriceSortOption,
  type Product,
  type ProductFilterParams,
  type ProductSection,
} from "@/types/product";
import { filterAndSortProducts } from "@/lib/productFilters";
import { buildGeneralWhatsAppUrl, sortSizes } from "@/lib/format";
import { ProductCard } from "@/components/ui/ProductCard";
import { SearchIcon, WhatsAppIcon } from "@/components/ui/Icons";

/** Máximo de prendas renderizadas por tanda (<= 12 para mantener el DOM liviano en móviles). */
const CATALOG_PAGE_SIZE = 12;

interface CatalogBrowserProps {
  products: Product[];
  initialFilters: ProductFilterParams;
}

export function CatalogBrowser({
  products,
  initialFilters,
}: CatalogBrowserProps) {
  const [query, setQuery] = useState(initialFilters.q ?? "");
  const [section, setSection] = useState<ProductSection | "">(
    initialFilters.section ?? "",
  );
  const [category, setCategory] = useState(initialFilters.category ?? "");
  const [size, setSize] = useState(initialFilters.size ?? "");
  const [sort, setSort] = useState<PriceSortOption>(
    initialFilters.sort ?? "featured",
  );
  const [visibleCount, setVisibleCount] = useState(CATALOG_PAGE_SIZE);

  const syncUrl = (next: {
    q: string;
    section: ProductSection | "";
    category: string;
    size: string;
    sort: PriceSortOption;
  }) => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (next.section) params.set("section", next.section);
    if (next.category) params.set("category", next.category);
    if (next.size) params.set("size", next.size);
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.sort && next.sort !== "featured") params.set("sort", next.sort);

    const qs = params.toString();
    const nextUrl = qs ? `/catalogo?${qs}` : "/catalogo";
    window.history.replaceState(null, "", nextUrl);
  };

  // Combina las 4 categorías base con cualquier categoría adicional cargada en Supabase
  const categoryOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of PRODUCT_CATEGORIES) {
      map.set(cat.value, cat.label);
    }
    for (const item of products) {
      const normalized = item.category.trim().toLowerCase();
      if (normalized && !map.has(normalized)) {
        map.set(normalized, getCategoryLabel(normalized));
      }
    }
    return Array.from(map.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [products]);

  const availableSizes = useMemo(() => {
    const scope = products.filter((p) => {
      if (section && p.section !== section) return false;
      if (category && p.category.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      return true;
    });
    const unique = new Set<string>();
    for (const item of scope) {
      for (const s of item.sizes) {
        unique.add(s);
      }
    }
    return sortSizes(Array.from(unique));
  }, [products, section, category]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        q: query,
        section: section || undefined,
        category: category || undefined,
        size: size || undefined,
        sort,
      }),
    [products, query, section, category, size, sort],
  );

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const remainingCount = filteredProducts.length - visibleProducts.length;

  const hasActiveFilters = Boolean(
    query.trim() || section || category || size || sort !== "featured",
  );

  const handleSectionChange = (nextSection: ProductSection | "") => {
    const nextScope = products.filter((p) => {
      if (nextSection && p.section !== nextSection) return false;
      if (category && p.category.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      return true;
    });
    const validSize =
      size && nextScope.some((p) => p.sizes.includes(size)) ? size : "";

    setSection(nextSection);
    setSize(validSize);
    setVisibleCount(CATALOG_PAGE_SIZE);
    syncUrl({
      q: query,
      section: nextSection,
      category,
      size: validSize,
      sort,
    });
  };

  const handleCategoryChange = (nextCategory: string) => {
    const nextScope = products.filter((p) => {
      if (section && p.section !== section) return false;
      if (
        nextCategory &&
        p.category.toLowerCase() !== nextCategory.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
    const validSize =
      size && nextScope.some((p) => p.sizes.includes(size)) ? size : "";

    setCategory(nextCategory);
    setSize(validSize);
    setVisibleCount(CATALOG_PAGE_SIZE);
    syncUrl({
      q: query,
      section,
      category: nextCategory,
      size: validSize,
      sort,
    });
  };

  const handleSizeChange = (nextSize: string) => {
    setSize(nextSize);
    setVisibleCount(CATALOG_PAGE_SIZE);
    syncUrl({ q: query, section, category, size: nextSize, sort });
  };

  const handleSortChange = (nextSort: PriceSortOption) => {
    setSort(nextSort);
    setVisibleCount(CATALOG_PAGE_SIZE);
    syncUrl({ q: query, section, category, size, sort: nextSort });
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setVisibleCount(CATALOG_PAGE_SIZE);
    syncUrl({ q: nextQuery, section, category, size, sort });
  };

  const handleReset = () => {
    setQuery("");
    setSection("");
    setCategory("");
    setSize("");
    setSort("featured");
    setVisibleCount(CATALOG_PAGE_SIZE);
    syncUrl({ q: "", section: "", category: "", size: "", sort: "featured" });
  };

  return (
    <div>
      <div className="border-b border-stone-200 pb-6">
        <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
          Catálogo online
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
          {section
            ? `Catálogo · ${SECTION_LABELS[section]}`
            : "Todas las prendas"}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Precios en pesos argentinos. Elegí una prenda para ver los talles
          disponibles y reservar por WhatsApp.
        </p>
      </div>

      {/* Estado vacío global si todavía no hay prendas cargadas en Supabase */}
      {products.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-stone-200 bg-[#FAF9F6] px-6 py-14 text-center">
          <h2 className="font-display text-lg font-semibold text-[#18181B]">
            Todavía no hay prendas publicadas
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600">
            Estamos cargando el catálogo de esta temporada. Mientras tanto podés
            escribirnos por WhatsApp para consultar novedades o acercarte a
            nuestro local físico.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={buildGeneralWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#18181B] transition-[background-color,border-color,transform] duration-200 hover:border-stone-400 hover:bg-stone-50 active:scale-[0.98]"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#16A34A]" />
              <span>Consultar por WhatsApp</span>
            </a>
            <Link
              href="/#local"
              className="inline-flex items-center justify-center rounded-lg bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-stone-800 active:scale-[0.98]"
            >
              Ver ubicación del local
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4 sm:p-5">
            <div
              role="group"
              aria-label="Filtrar por sección"
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                onClick={() => handleSectionChange("")}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] sm:text-sm ${
                  section === ""
                    ? "bg-[#18181B] text-white"
                    : "border border-stone-300 bg-white text-[#18181B] hover:border-[#18181B]"
                }`}
              >
                Todas
              </button>
              {PRODUCT_SECTIONS.map((item) => {
                const active = section === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleSectionChange(item.value)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] sm:text-sm ${
                      active
                        ? "bg-[#18181B] text-white"
                        : "border border-stone-300 bg-white text-[#18181B] hover:border-[#18181B]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
              <div className="relative sm:col-span-2 lg:col-span-5">
                <label htmlFor="catalog-search" className="sr-only">
                  Buscar prenda por nombre
                </label>
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="catalog-search"
                  type="search"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Buscar por nombre (ej. remera, jean, buzo...)"
                  className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-4 pl-10 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="catalog-category" className="sr-only">
                  Categoría
                </label>
                <select
                  id="catalog-category"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
                >
                  <option value="">Todas las categorías</option>
                  {categoryOptions.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="catalog-size" className="sr-only">
                  Talle
                </label>
                <select
                  id="catalog-size"
                  value={size}
                  onChange={(e) => handleSizeChange(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
                >
                  <option value="">Todos los talles</option>
                  {availableSizes.map((s) => (
                    <option key={s} value={s}>
                      Talle {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="catalog-sort" className="sr-only">
                  Ordenar por
                </label>
                <select
                  id="catalog-sort"
                  value={sort}
                  onChange={(e) =>
                    handleSortChange(e.target.value as PriceSortOption)
                  }
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
                >
                  <option value="featured">Destacados</option>
                  <option value="price_asc">Menor precio</option>
                  <option value="price_desc">Mayor precio</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/80 pt-3 text-xs text-stone-600">
              <p>
                Mostrando{" "}
                <span className="font-semibold text-[#18181B]">
                  {visibleProducts.length}
                </span>{" "}
                de{" "}
                <span className="font-semibold text-[#18181B]">
                  {filteredProducts.length}
                </span>{" "}
                {filteredProducts.length === 1 ? "prenda" : "prendas"}
                {section ? ` en ${SECTION_LABELS[section]}` : ""}
                {category ? ` · ${getCategoryLabel(category)}` : ""}
                {size ? ` · Talle ${size}` : ""}
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="font-semibold text-[#18181B] underline underline-offset-4 transition-colors hover:text-stone-600"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>

          {visibleProducts.length > 0 ? (
            <>
              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {remainingCount > 0 && (
                <div className="mt-10 flex flex-col items-center gap-2 border-t border-stone-200/70 pt-8">
                  <p className="text-xs text-stone-500">
                    Viste {visibleProducts.length} de {filteredProducts.length}{" "}
                    prendas
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) => prev + CATALOG_PAGE_SIZE)
                    }
                    className="rounded-lg bg-[#18181B] px-6 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-stone-800 active:scale-[0.98]"
                  >
                    Cargar más ({remainingCount}{" "}
                    {remainingCount === 1 ? "restante" : "restantes"})
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-10 rounded-2xl border border-stone-200 bg-[#FAF9F6] px-6 py-12 text-center">
              <h2 className="font-display text-lg font-semibold text-[#18181B]">
                No encontramos prendas con esos filtros
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
                Probá quitando alguno de los filtros o consultanos por WhatsApp
                si estás buscando un talle o modelo puntual en el local.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-lg bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-stone-800 active:scale-[0.98]"
                >
                  Ver todo el catálogo
                </button>
                <a
                  href={buildGeneralWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#18181B] transition-[background-color,border-color,transform] duration-200 hover:border-stone-400 hover:bg-stone-50 active:scale-[0.98]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#16A34A]" />
                  <span>Consultar por WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
