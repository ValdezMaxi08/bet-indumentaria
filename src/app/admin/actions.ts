"use server";

import { revalidatePath } from "next/cache";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/env";
import {
  createSupabaseServerClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { extractStoragePathsFromUrls } from "@/lib/supabase/storage";
import { slugify } from "@/lib/slug";
import { isValidSection, type ProductPayload } from "@/types/product";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function revalidatePublicAndAdminRoutes(slugs: (string | null | undefined)[]) {
  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath("/(store)/producto/[slug]", "page");
  for (const slug of slugs) {
    if (slug) {
      revalidatePath(`/producto/${slug}`);
    }
  }
  revalidatePath("/admin");
}

async function ensureUniqueSlug(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  desiredInput: string,
  excludeId?: string,
): Promise<string> {
  const base = slugify(desiredInput) || "prenda";

  const { data } = await supabase
    .from("products")
    .select("id, slug")
    .ilike("slug", `${base}%`);

  const taken = new Set(
    (data ?? [])
      .filter((row: { id: string; slug: string }) => row.id !== excludeId)
      .map((row: { id: string; slug: string }) => row.slug.toLowerCase()),
  );

  if (!taken.has(base)) {
    return base;
  }

  let counter = 2;
  while (taken.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

async function deleteStorageUrls(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  urls: string[],
) {
  const paths = extractStoragePathsFromUrls(urls);
  if (paths.length === 0) return;

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .remove(paths);

  if (error) {
    console.error(
      "[Supabase Storage] No se pudieron borrar archivos:",
      error.message,
      paths,
    );
  }
}

function validateProductPayload(payload: ProductPayload): string | null {
  if (!payload.name.trim()) {
    return "Ingresá el nombre de la prenda.";
  }
  if (!Number.isInteger(payload.price) || payload.price <= 0) {
    return "El precio debe ser un número entero mayor a 0.";
  }
  if (!isValidSection(payload.section)) {
    return "Seleccioná una sección válida (Mujer, Hombre o Niños).";
  }
  if (!payload.category.trim()) {
    return "Seleccioná o escribí una categoría.";
  }
  return null;
}

export async function createProductAction(
  payload: ProductPayload,
): Promise<ActionResult<{ id: string; slug: string }>> {
  await requireAdminUser();

  const validationError = validateProductPayload(payload);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  const supabase = await createSupabaseServerClient();
  const slug = await ensureUniqueSlug(
    supabase,
    payload.slug?.trim() || payload.name,
  );

  const { data, error } = await supabase
    .from("products")
    .insert({
      name: payload.name.trim(),
      slug,
      description: payload.description.trim(),
      price: Math.round(payload.price),
      section: payload.section,
      category: payload.category.trim().toLowerCase(),
      sizes: payload.sizes.map((s) => s.trim()).filter(Boolean),
      images: payload.images.map((img) => img.trim()).filter(Boolean),
      in_stock: Boolean(payload.inStock),
      featured: Boolean(payload.featured),
    })
    .select("id, slug")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "No se pudo guardar la prenda.",
    };
  }

  revalidatePublicAndAdminRoutes([data.slug]);
  return { ok: true, data: { id: data.id, slug: data.slug } };
}

export async function updateProductAction(
  id: string,
  payload: ProductPayload,
): Promise<ActionResult<{ slug: string }>> {
  await requireAdminUser();

  const validationError = validateProductPayload(payload);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  const supabase = await createSupabaseServerClient();

  const { data: existing, error: fetchError } = await supabase
    .from("products")
    .select("slug, images")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing) {
    return { ok: false, error: "No encontramos la prenda que intentás editar." };
  }

  const nextSlug = await ensureUniqueSlug(
    supabase,
    payload.slug?.trim() || payload.name,
    id,
  );

  const nextImages = payload.images.map((img) => img.trim()).filter(Boolean);

  const { error: updateError } = await supabase
    .from("products")
    .update({
      name: payload.name.trim(),
      slug: nextSlug,
      description: payload.description.trim(),
      price: Math.round(payload.price),
      section: payload.section,
      category: payload.category.trim().toLowerCase(),
      sizes: payload.sizes.map((s) => s.trim()).filter(Boolean),
      images: nextImages,
      in_stock: Boolean(payload.inStock),
      featured: Boolean(payload.featured),
    })
    .eq("id", id);

  if (updateError) {
    return {
      ok: false,
      error: updateError.message ?? "No se pudieron guardar los cambios.",
    };
  }

  // Borra del bucket `product-images` las fotos quitadas durante la edición
  const previousImages: string[] = Array.isArray(existing.images)
    ? existing.images
    : [];
  const nextImagesSet = new Set(nextImages);
  const removedImages = previousImages.filter((url) => !nextImagesSet.has(url));
  await deleteStorageUrls(supabase, removedImages);

  revalidatePublicAndAdminRoutes([existing.slug, nextSlug]);
  return { ok: true, data: { slug: nextSlug } };
}

export async function toggleProductStockAction(
  id: string,
  inStock: boolean,
): Promise<ActionResult<{ inStock: boolean }>> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("products")
    .update({ in_stock: inStock })
    .eq("id", id)
    .select("slug")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "No se pudo actualizar el stock.",
    };
  }

  revalidatePublicAndAdminRoutes([data.slug]);
  return { ok: true, data: { inStock } };
}

export async function toggleProductFeaturedAction(
  id: string,
  featured: boolean,
): Promise<ActionResult<{ featured: boolean }>> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("products")
    .update({ featured })
    .eq("id", id)
    .select("slug")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "No se pudo actualizar el estado destacado.",
    };
  }

  revalidatePublicAndAdminRoutes([data.slug]);
  return { ok: true, data: { featured } };
}

export async function updateProductPriceAction(
  id: string,
  price: number,
): Promise<ActionResult<{ price: number }>> {
  await requireAdminUser();

  const rounded = Math.round(price);
  if (!Number.isInteger(rounded) || rounded <= 0) {
    return { ok: false, error: "Ingresá un precio válido mayor a 0." };
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("products")
    .update({ price: rounded })
    .eq("id", id)
    .select("slug")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "No se pudo actualizar el precio.",
    };
  }

  revalidatePublicAndAdminRoutes([data.slug]);
  return { ok: true, data: { price: rounded } };
}

export async function deleteProductAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  await requireAdminUser();
  const supabase = await createSupabaseServerClient();

  const { data: existing, error: fetchError } = await supabase
    .from("products")
    .select("slug, images")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing) {
    return { ok: false, error: "La prenda ya no existe o no se encontró." };
  }

  const { error: deleteError } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return {
      ok: false,
      error: deleteError.message ?? "No se pudo eliminar la prenda.",
    };
  }

  const imagesToDelete: string[] = Array.isArray(existing.images)
    ? existing.images
    : [];
  await deleteStorageUrls(supabase, imagesToDelete);

  revalidatePublicAndAdminRoutes([existing.slug]);
  return { ok: true, data: { id } };
}

