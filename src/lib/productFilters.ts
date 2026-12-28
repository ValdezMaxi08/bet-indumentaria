import type { Product, ProductFilterParams } from "@/types/product";

/**
 * Normaliza texto para búsquedas sin distinguir acentos ni mayúsculas.
 */
function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Filtrado y ordenamiento puro en memoria (apto tanto para Server como Client Components).
 */
export function filterAndSortProducts(
  products: Product[],
  filters: ProductFilterParams,
): Product[] {
  const query = filters.q ? normalizeText(filters.q) : "";
  const categoryFilter = filters.category
    ? normalizeText(filters.category)
    : "";

  const filtered = products.filter((product) => {
    if (filters.section && product.section !== filters.section) return false;
    if (
      categoryFilter &&
      normalizeText(product.category) !== categoryFilter
    ) {
      return false;
    }
    if (filters.size && !product.sizes.includes(filters.size)) return false;
    if (query) {
      const searchable = normalizeText(product.name);
      if (!searchable.includes(query)) return false;
    }
    return true;
  });

  if (filters.sort === "price_asc") {
    return [...filtered].sort((a, b) => a.price - b.price);
  }
  if (filters.sort === "price_desc") {
    return [...filtered].sort((a, b) => b.price - a.price);
  }

  return [...filtered].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

