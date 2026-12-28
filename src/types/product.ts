/**
 * Tipos de dominio mapeados directamente a la tabla `public.products` en Supabase.
 */

export type ProductSection = "mujer" | "hombre" | "ninos";

export type KnownProductCategory =
  | "remeras"
  | "pantalones"
  | "abrigos"
  | "accesorios";

export type ProductCategory = KnownProductCategory | (string & {});

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  section: ProductSection;
  category: string;
  sizes: string[];
  images: string[];
  inStock: boolean;
  featured: boolean;
  createdAt: string;
}

/**
 * Representación exacta en snake_case de las columnas en PostgreSQL (`public.products`).
 */
export interface ProductDbRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  section: ProductSection;
  category: string;
  sizes: string[] | null;
  images: string[] | null;
  in_stock: boolean;
  featured: boolean;
  created_at: string;
}

export interface ProductPayload {
  name: string;
  slug?: string;
  description: string;
  price: number;
  section: ProductSection;
  category: string;
  sizes: string[];
  images: string[];
  inStock: boolean;
  featured: boolean;
}

export type PriceSortOption = "featured" | "price_asc" | "price_desc";

export interface ProductFilterParams {
  q?: string;
  section?: ProductSection;
  category?: string;
  size?: string;
  sort?: PriceSortOption;
}

export const PRODUCT_SECTIONS: readonly {
  value: ProductSection;
  label: string;
  description: string;
}[] = [
  {
    value: "mujer",
    label: "Mujer",
    description: "Básicos versátiles, denim y abrigos atemporales",
  },
  {
    value: "hombre",
    label: "Hombre",
    description: "Cortes cómodos, gabardinas y prendas urbanas",
  },
  {
    value: "ninos",
    label: "Niños",
    description: "Algodón suave y prendas resistentes para todos los días",
  },
] as const;

export const PRODUCT_CATEGORIES: readonly {
  value: KnownProductCategory;
  label: string;
}[] = [
  { value: "remeras", label: "Remeras" },
  { value: "pantalones", label: "Pantalones" },
  { value: "abrigos", label: "Abrigos" },
  { value: "accesorios", label: "Accesorios" },
] as const;

export const SECTION_LABELS: Record<ProductSection, string> = {
  mujer: "Mujer",
  hombre: "Hombre",
  ninos: "Niños",
};

export const CATEGORY_LABELS: Record<string, string> = {
  remeras: "Remeras",
  pantalones: "Pantalones",
  abrigos: "Abrigos",
  accesorios: "Accesorios",
};

export function getCategoryLabel(category: string): string {
  const normalized = category.trim().toLowerCase();
  if (CATEGORY_LABELS[normalized]) {
    return CATEGORY_LABELS[normalized];
  }
  if (!normalized) return "General";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function isValidSection(value: unknown): value is ProductSection {
  return value === "mujer" || value === "hombre" || value === "ninos";
}

export function isValidSort(value: unknown): value is PriceSortOption {
  return (
    value === "featured" || value === "price_asc" || value === "price_desc"
  );
}
