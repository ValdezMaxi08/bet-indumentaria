import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Product, ProductDbRow } from "@/types/product";

const PRODUCT_COLUMNS =
  "id, name, slug, description, price, section, category, sizes, images, in_stock, featured, created_at";

/**
 * Mapea una fila `snake_case` de `public.products` en PostgreSQL a la interfaz `Product`.
 */
export function mapDbRowToProduct(row: ProductDbRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    price: Number(row.price),
    section: row.section,
    category: row.category,
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    images: Array.isArray(row.images) ? row.images : [],
    inStock: Boolean(row.in_stock),
    featured: Boolean(row.featured),
    createdAt: row.created_at,
  };
}

/**
 * Obtiene todas las prendas públicas desde `public.products` en Supabase.
 */
export async function getAllProducts(): Promise<Product[]> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[Supabase] Error al leer public.products:", error.message);
      return [];
    }

    return ((data ?? []) as ProductDbRow[]).map(mapDbRowToProduct);
  } catch (error) {
    console.error("[Supabase] Error de conexión al leer catálogo:", error);
    return [];
  }
}

/**
 * Obtiene prendas destacadas para la portada (máximo `limit`).
 */
export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("featured", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error(
        "[Supabase] Error al leer prendas destacadas:",
        error.message,
      );
      return [];
    }

    return ((data ?? []) as ProductDbRow[]).map(mapDbRowToProduct);
  } catch (error) {
    console.error("[Supabase] Error de conexión en destacadas:", error);
    return [];
  }
}

/**
 * Obtiene una prenda individual por su `slug` único.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      console.error(
        `[Supabase] Error al leer producto "${slug}":`,
        error.message,
      );
      return null;
    }

    return data ? mapDbRowToProduct(data as ProductDbRow) : null;
  } catch (error) {
    console.error(`[Supabase] Error de conexión en producto "${slug}":`, error);
    return null;
  }
}

/**
 * Obtiene prendas relacionadas de la misma sección (y completa con recientes si faltan).
 */
export async function getRelatedProducts(
  product: Product,
  limit = 4,
): Promise<Product[]> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .neq("id", product.id)
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(20);

    if (error || !data) {
      return [];
    }

    const mapped = (data as ProductDbRow[]).map(mapDbRowToProduct);
    const sameSection = mapped.filter(
      (item) => item.section === product.section,
    );
    const others = mapped.filter((item) => item.section !== product.section);

    return [...sameSection, ...others].slice(0, limit);
  } catch {
    return [];
  }
}

/**
 * Lecturas autenticadas para el panel `/admin`.
 */
export async function getAdminProducts(): Promise<Product[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`No se pudo cargar el listado de prendas: ${error.message}`);
  }

  return ((data ?? []) as ProductDbRow[]).map(mapDbRowToProduct);
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getAdminProductById(id: string): Promise<Product | null> {
  if (!UUID_REGEX.test(id)) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo leer la prenda solicitada: ${error.message}`);
  }

  return data ? mapDbRowToProduct(data as ProductDbRow) : null;
}
