"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  deleteProductAction,
  toggleProductFeaturedAction,
  toggleProductStockAction,
  updateProductPriceAction,
} from "@/app/admin/actions";
import { formatPriceARS } from "@/lib/format";
import {
  getCategoryLabel,
  PRODUCT_SECTIONS,
  SECTION_LABELS,
  type Product,
  type ProductSection,
} from "@/types/product";
import {
  CheckIcon,
  ExternalLinkIcon,
  ImagePlaceholderIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  XIcon,
} from "@/components/ui/Icons";

interface AdminProductListProps {
  initialProducts: Product[];
}

export function AdminProductList({ initialProducts }: AdminProductListProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [sectionFilter, setSectionFilter] = useState<ProductSection | "">("");
  const [stockFilter, setStockFilter] = useState<"all" | "in" | "out">("all");

  // Estados por prenda
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const setItemBusy = (id: string, busy: boolean) => {
    setBusyIds((prev) => ({ ...prev, [id]: busy }));
  };

  const stats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.inStock).length;
    const featured = products.filter((p) => p.featured).length;
    return { total, inStock, featured };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

    return products.filter((p) => {
      if (sectionFilter && p.section !== sectionFilter) return false;
      if (stockFilter === "in" && !p.inStock) return false;
      if (stockFilter === "out" && p.inStock) return false;
      if (q) {
        const hay = `${p.name} ${p.category}`
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, sectionFilter, stockFilter]);

  const handleToggleStock = async (product: Product) => {
    const nextValue = !product.inStock;
    setFeedback(null);
    setItemBusy(product.id, true);
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, inStock: nextValue } : item,
      ),
    );

    const result = await toggleProductStockAction(product.id, nextValue);
    setItemBusy(product.id, false);

    if (!result.ok) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, inStock: product.inStock } : item,
        ),
      );
      setFeedback({ type: "error", text: result.error });
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    const nextValue = !product.featured;
    setFeedback(null);
    setItemBusy(product.id, true);
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, featured: nextValue } : item,
      ),
    );

    const result = await toggleProductFeaturedAction(product.id, nextValue);
    setItemBusy(product.id, false);

    if (!result.ok) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id
            ? { ...item, featured: product.featured }
            : item,
        ),
      );
      setFeedback({ type: "error", text: result.error });
    }
  };

  const startPriceEdit = (product: Product) => {
    setFeedback(null);
    setConfirmDeleteId(null);
    setEditingPriceId(product.id);
    setPriceDraft(String(product.price));
  };

  const saveQuickPrice = async (product: Product) => {
    const parsed = Number(priceDraft.replace(/\D/g, ""));
    if (!Number.isInteger(parsed) || parsed <= 0) {
      setFeedback({
        type: "error",
        text: "Ingresá un precio válido en pesos (número entero mayor a 0).",
      });
      return;
    }

    setFeedback(null);
    setItemBusy(product.id, true);
    const result = await updateProductPriceAction(product.id, parsed);
    setItemBusy(product.id, false);

    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, price: parsed } : item,
      ),
    );
    setEditingPriceId(null);
    setFeedback({
      type: "ok",
      text: `Precio actualizado: ${product.name} → ${formatPriceARS(parsed)}`,
    });
  };

  const handleConfirmDelete = async (product: Product) => {
    setFeedback(null);
    setItemBusy(product.id, true);
    const result = await deleteProductAction(product.id);
    setItemBusy(product.id, false);

    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setProducts((prev) => prev.filter((item) => item.id !== product.id));
    setConfirmDeleteId(null);
    setFeedback({
      type: "ok",
      text: `Prenda eliminada (junto con sus fotos): ${product.name}`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Cabecera y botón principal */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
            Gestión de catálogo
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
            Prendas publicadas
          </h1>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
            <span>
              <strong className="text-[#18181B]">{stats.total}</strong> total
            </span>
            <span>
              <strong className="text-[#18181B]">{stats.inStock}</strong> en
              stock
            </span>
            <span>
              <strong className="text-[#18181B]">{stats.featured}</strong>{" "}
              destacadas
            </span>
          </div>
        </div>

        <Link
          href="/admin/productos/nuevo"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#18181B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-stone-800"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Nueva prenda</span>
        </Link>
      </div>

      {/* Feedback de operaciones */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium sm:text-sm ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-stone-200 bg-[#FAF9F6] text-[#18181B]"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Cerrar aviso"
            className="shrink-0 text-stone-500 hover:text-[#18181B]"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Buscador y filtros rápidos */}
      {products.length > 0 && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <label htmlFor="admin-search" className="sr-only">
              Buscar prenda
            </label>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              id="admin-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre o categoría..."
              className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-4 pl-10 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="admin-section" className="sr-only">
              Filtrar por sección
            </label>
            <select
              id="admin-section"
              value={sectionFilter}
              onChange={(e) =>
                setSectionFilter(e.target.value as ProductSection | "")
              }
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
            >
              <option value="">Todas las secciones</option>
              {PRODUCT_SECTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="admin-stock" className="sr-only">
              Filtrar por stock
            </label>
            <select
              id="admin-stock"
              value={stockFilter}
              onChange={(e) =>
                setStockFilter(e.target.value as "all" | "in" | "out")
              }
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
            >
              <option value="all">Todo el stock</option>
              <option value="in">Solo en stock</option>
              <option value="out">Solo sin stock</option>
            </select>
          </div>
        </div>
      )}

      {/* Listado de prendas (tarjetas cómodas en celular y fila ordenada en PC) */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-[#FAF9F6] px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-[#18181B]">
            Todavía no cargaste prendas
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            Subí tu primera prenda con fotos directo desde el celular o la PC.
            Las fotos se comprimen automáticamente en WebP antes de subirse.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/productos/nuevo"
              className="inline-flex items-center gap-2 rounded-xl bg-[#18181B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-stone-800"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Cargar primera prenda</span>
            </Link>
          </div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] px-6 py-10 text-center">
          <p className="text-sm font-medium text-[#18181B]">
            No hay prendas que coincidan con la búsqueda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSectionFilter("");
              setStockFilter("all");
            }}
            className="mt-3 text-xs font-semibold text-[#18181B] underline underline-offset-4"
          >
            Mostrar todas
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProducts.map((product) => {
            const isBusy = Boolean(busyIds[product.id]);
            const isEditingPrice = editingPriceId === product.id;
            const isConfirmingDelete = confirmDeleteId === product.id;
            const thumb = product.images[0];

            return (
              <article
                key={product.id}
                className={`rounded-2xl border border-stone-200 bg-white p-4 transition-opacity ${
                  isBusy ? "opacity-60" : ""
                }`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Miniatura + info principal */}
                  <div className="flex min-w-0 items-start gap-3.5">
                    <div className="relative h-24 w-[72px] shrink-0 overflow-hidden rounded-xl bg-[#F5F5F4]">
                      {thumb ? (
                        <Image
                          src={thumb}
                          alt={product.name}
                          fill
                          sizes="80px"
                          className="object-cover object-center"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-stone-400">
                          <ImagePlaceholderIcon className="h-6 w-6" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-semibold text-stone-700 ring-1 ring-stone-200">
                          {SECTION_LABELS[product.section]}
                        </span>
                        <span className="text-[11px] font-medium text-stone-500">
                          {getCategoryLabel(product.category)}
                        </span>
                        {!product.inStock && (
                          <span className="rounded bg-stone-200 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                            Sin stock
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-1.5">
                        <h2 className="truncate text-sm font-semibold text-[#18181B] sm:text-base">
                          {product.name}
                        </h2>
                        <Link
                          href={`/producto/${product.slug}`}
                          target="_blank"
                          aria-label={`Ver ${product.name} en la tienda`}
                          className="shrink-0 text-stone-400 hover:text-[#18181B]"
                        >
                          <ExternalLinkIcon className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                      {product.sizes.length > 0 && (
                        <p className="mt-0.5 text-xs text-stone-500">
                          Talles: {product.sizes.join(" · ")}
                        </p>
                      )}

                      {/* Precio + edición rápida inline */}
                      <div className="mt-2">
                        {isEditingPrice ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              void saveQuickPrice(product);
                            }}
                            className="flex flex-wrap items-center gap-2"
                          >
                            <div className="relative flex items-center">
                              <span className="pointer-events-none absolute left-2.5 text-xs font-semibold text-stone-500">
                                $
                              </span>
                              <input
                                type="number"
                                inputMode="numeric"
                                min={1}
                                step={1}
                                value={priceDraft}
                                onChange={(e) => setPriceDraft(e.target.value)}
                                aria-label="Nuevo precio en ARS"
                                className="w-32 rounded-lg border border-[#18181B] bg-white py-1.5 pr-2.5 pl-6 text-sm font-semibold text-[#18181B] focus:outline-none"
                                autoFocus
                              />
                            </div>
                            <button
                              type="submit"
                              disabled={isBusy}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#18181B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
                            >
                              <CheckIcon className="h-3.5 w-3.5" />
                              <span>Guardar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingPriceId(null)}
                              className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:border-[#18181B]"
                            >
                              Cancelar
                            </button>
                          </form>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-base font-bold text-[#18181B]">
                              {formatPriceARS(product.price)}
                            </span>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => startPriceEdit(product)}
                              className="rounded-md border border-stone-200 bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-stone-700 transition-colors hover:border-[#18181B] hover:text-[#18181B]"
                            >
                              Editar precio
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Switches rápidos + acciones Editar / Eliminar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3 lg:shrink-0 lg:justify-end lg:border-t-0 lg:pt-0">
                    {/* Switches */}
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={product.inStock}
                        disabled={isBusy}
                        onClick={() => void handleToggleStock(product)}
                        className="inline-flex items-center gap-2 text-xs font-medium text-[#18181B]"
                      >
                        <span
                          className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                            product.inStock ? "bg-[#18181B]" : "bg-stone-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                              product.inStock
                                ? "translate-x-5"
                                : "translate-x-1"
                            }`}
                          />
                        </span>
                        <span>{product.inStock ? "En stock" : "Sin stock"}</span>
                      </button>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={product.featured}
                        disabled={isBusy}
                        onClick={() => void handleToggleFeatured(product)}
                        className="inline-flex items-center gap-2 text-xs font-medium text-[#18181B]"
                      >
                        <span
                          className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                            product.featured ? "bg-[#18181B]" : "bg-stone-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                              product.featured
                                ? "translate-x-5"
                                : "translate-x-1"
                            }`}
                          />
                        </span>
                        <span>Destacado</span>
                      </button>
                    </div>

                    {/* Botones Editar / Eliminar */}
                    <div className="flex items-center gap-2">
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleConfirmDelete(product)}
                            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700"
                          >
                            Sí, eliminar
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:border-[#18181B]"
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <Link
                            href={`/admin/productos/${product.id}/editar`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-[#18181B] transition-colors hover:border-[#18181B]"
                          >
                            <PencilIcon className="h-3.5 w-3.5" />
                            <span>Editar</span>
                          </Link>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setEditingPriceId(null);
                              setConfirmDeleteId(product.id);
                            }}
                            aria-label={`Eliminar ${product.name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:border-red-600 hover:bg-red-50"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                            <span>Eliminar</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

