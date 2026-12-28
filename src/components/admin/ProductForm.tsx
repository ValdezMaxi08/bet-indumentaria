"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createProductAction, updateProductAction } from "@/app/admin/actions";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  buildStorageFilePath,
  extractStoragePathsFromUrls,
} from "@/lib/supabase/storage";
import {
  compressImageInBrowser,
  formatFileSize,
} from "@/lib/imageCompression";
import { slugify } from "@/lib/slug";
import {
  formatPriceARS,
  getCashDiscountPercent,
  getCashDiscountPrice,
  sortSizes,
} from "@/lib/format";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_SECTIONS,
  type Product,
  type ProductSection,
} from "@/types/product";
import {
  ArrowLeftIcon,
  PlusIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/ui/Icons";

const ALPHA_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Único"];
const PANTS_SIZES = ["36", "38", "40", "42", "44", "46", "48"];
const KIDS_SIZES = ["4", "6", "8", "10", "12", "14"];

interface ProductFormProps {
  mode: "create" | "edit";
  initialProduct?: Product;
}

export function ProductForm({ mode, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [priceInput, setPriceInput] = useState(
    initialProduct ? String(initialProduct.price) : "",
  );
  const [section, setSection] = useState<ProductSection>(
    initialProduct?.section ?? "mujer",
  );

  const initialCat = initialProduct?.category?.trim().toLowerCase() ?? "remeras";
  const isKnownInitialCat = PRODUCT_CATEGORIES.some(
    (c) => c.value === initialCat,
  );
  const [categorySelect, setCategorySelect] = useState(
    isKnownInitialCat ? initialCat : "otra",
  );
  const [customCategory, setCustomCategory] = useState(
    isKnownInitialCat ? "" : initialCat,
  );

  const [sizes, setSizes] = useState<string[]>(initialProduct?.sizes ?? []);
  const [customSize, setCustomSize] = useState("");
  const [description, setDescription] = useState(
    initialProduct?.description ?? "",
  );
  const [inStock, setInStock] = useState(initialProduct?.inStock ?? true);
  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);

  const [images, setImages] = useState<string[]>(initialProduct?.images ?? []);
  // Registra fotos subidas en esta sesión (aún no guardadas) para limpiarlas si se quitan o cancela
  const [sessionUploadedUrls, setSessionUploadedUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);

  const [keepExistingSlug, setKeepExistingSlug] = useState(mode === "edit");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resolvedCategory =
    categorySelect === "otra"
      ? customCategory.trim().toLowerCase()
      : categorySelect;

  const previewSlug =
    mode === "edit" && keepExistingSlug && initialProduct
      ? initialProduct.slug
      : slugify(name) || "nueva-prenda";

  const numericPrice = Number(priceInput.replace(/\D/g, "")) || 0;
  const cashDiscountPercent = getCashDiscountPercent();

  const toggleSize = (size: string) => {
    setSizes((prev) =>
      prev.includes(size)
        ? prev.filter((item) => item !== size)
        : sortSizes([...prev, size]),
    );
  };

  const handleAddCustomSize = () => {
    const cleaned = customSize.trim();
    if (!cleaned) return;
    if (!sizes.includes(cleaned)) {
      setSizes((prev) => sortSizes([...prev, cleaned]));
    }
    setCustomSize("");
  };

  const handleFilesSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    setErrorMessage(null);
    setUploadNote(null);
    setIsUploading(true);

    const files = Array.from(fileList);
    const supabase = createSupabaseBrowserClient();
    const newlyUploaded: string[] = [];

    let totalOriginal = 0;
    let totalCompressed = 0;

    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          throw new Error(`"${file.name}" no es una imagen válida.`);
        }

        const compressed = await compressImageInBrowser(file, {
          maxWidth: 1200,
          quality: 0.8,
          maxTargetBytes: 200 * 1024,
        });

        totalOriginal += compressed.originalSize;
        totalCompressed += compressed.compressedSize;

        const storagePath = buildStorageFilePath(
          slugify(name) || "prenda",
          compressed.extension,
        );

        const { error: uploadError } = await supabase.storage
          .from(PRODUCT_IMAGES_BUCKET)
          .upload(storagePath, compressed.blob, {
            contentType: compressed.mimeType,
            cacheControl: "31536000",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            `Error al subir "${file.name}": ${uploadError.message}`,
          );
        }

        const {
          data: { publicUrl },
        } = supabase.storage
          .from(PRODUCT_IMAGES_BUCKET)
          .getPublicUrl(storagePath);

        newlyUploaded.push(publicUrl);
      }

      setImages((prev) => [...prev, ...newlyUploaded]);
      setSessionUploadedUrls((prev) => [...prev, ...newlyUploaded]);
      setUploadNote(
        `${newlyUploaded.length} ${
          newlyUploaded.length === 1 ? "foto optimizada" : "fotos optimizadas"
        } (${formatFileSize(totalOriginal)} → ${formatFileSize(
          totalCompressed,
        )} WebP)`,
      );
    } catch (error) {
      // Si falló a mitad de un lote, limpiamos lo que ya se subió en ese intento
      if (newlyUploaded.length > 0) {
        const paths = extractStoragePathsFromUrls(newlyUploaded);
        if (paths.length > 0) {
          await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(paths);
        }
      }
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudieron subir las fotos. Intentá nuevamente.",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveImage = async (urlToRemove: string) => {
    setImages((prev) => prev.filter((url) => url !== urlToRemove));

    // Si la foto se subió en esta sesión sin guardarse todavía en DB, la borramos de inmediato del bucket
    if (sessionUploadedUrls.includes(urlToRemove)) {
      setSessionUploadedUrls((prev) => prev.filter((u) => u !== urlToRemove));
      const paths = extractStoragePathsFromUrls([urlToRemove]);
      if (paths.length > 0) {
        const supabase = createSupabaseBrowserClient();
        await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(paths);
      }
    }
  };

  const handleMakeCover = (index: number) => {
    if (index <= 0 || index >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const [chosen] = next.splice(index, 1);
      next.unshift(chosen);
      return next;
    });
  };

  const handleCancel = async () => {
    // Limpia fotos recién subidas que nunca se guardaron en la base
    if (sessionUploadedUrls.length > 0) {
      const paths = extractStoragePathsFromUrls(sessionUploadedUrls);
      if (paths.length > 0) {
        const supabase = createSupabaseBrowserClient();
        await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(paths);
      }
    }
    router.push("/admin");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (isUploading) {
      setErrorMessage("Esperá a que terminen de subirse las fotos.");
      return;
    }

    if (!name.trim()) {
      setErrorMessage("Ingresá el nombre de la prenda.");
      return;
    }

    if (!Number.isInteger(numericPrice) || numericPrice <= 0) {
      setErrorMessage("Ingresá un precio entero mayor a 0.");
      return;
    }

    if (!resolvedCategory) {
      setErrorMessage("Elegí o escribí una categoría.");
      return;
    }

    setIsSaving(true);

    const payload = {
      name: name.trim(),
      slug:
        mode === "edit" && keepExistingSlug && initialProduct
          ? initialProduct.slug
          : slugify(name),
      description: description.trim(),
      price: numericPrice,
      section,
      category: resolvedCategory,
      sizes,
      images,
      inStock,
      featured,
    };

    const result =
      mode === "edit" && initialProduct
        ? await updateProductAction(initialProduct.id, payload)
        : await createProductAction(payload);

    if (!result.ok) {
      setErrorMessage(result.error);
      setIsSaving(false);
      return;
    }

    setSessionUploadedUrls([]);
    router.push("/admin");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-[#18181B]"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span>Volver al listado</span>
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
            {mode === "edit" ? "Editar prenda" : "Cargar nueva prenda"}
          </h1>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {/* Bloque 1: Fotos con compresión automática WebP */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#18181B]">
              Fotos de la prenda
            </h2>
            <p className="mt-0.5 text-xs text-stone-600">
              Se redimensionan automáticamente (máx. 1200px) y se comprimen a
              WebP liviano desde tu celular o PC antes de subirlas.
            </p>
          </div>
          {images.length > 0 && (
            <span className="rounded-md bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold text-stone-700 ring-1 ring-stone-200">
              {images.length} {images.length === 1 ? "foto" : "fotos"}
            </span>
          )}
        </div>

        <div className="mt-4">
          <input
            ref={fileInputRef}
            id="product-photos"
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => void handleFilesSelected(e)}
            disabled={isUploading || isSaving}
            className="sr-only"
          />
          <label
            htmlFor="product-photos"
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-300 bg-[#FAF9F6] px-4 py-7 text-center transition-colors hover:border-[#18181B] ${
              isUploading ? "pointer-events-none opacity-60" : ""
            }`}
          >
            <UploadIcon className="h-6 w-6 text-[#18181B]" />
            <span className="text-sm font-semibold text-[#18181B]">
              {isUploading
                ? "Comprimiendo y subiendo fotos..."
                : "Sacar foto o elegir desde la galería"}
            </span>
            <span className="text-xs text-stone-500">
              Podés seleccionar varias fotos juntas (proporción vertical 3:4
              recomendada)
            </span>
          </label>

          {uploadNote && (
            <p className="mt-2.5 text-xs font-medium text-stone-700">
              {uploadNote}
            </p>
          )}
        </div>

        {images.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="overflow-hidden rounded-xl border border-stone-200 bg-[#FAF9F6]"
              >
                <div className="relative aspect-[3/4] w-full bg-[#F5F5F4]">
                  <Image
                    src={url}
                    alt={`Foto ${idx + 1} de la prenda`}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover object-center"
                  />
                  {idx === 0 && (
                    <span className="absolute top-2 left-2 rounded-md bg-[#18181B] px-2 py-0.5 text-[11px] font-semibold text-white">
                      Portada
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-1 bg-white p-2">
                  {idx > 0 ? (
                    <button
                      type="button"
                      onClick={() => handleMakeCover(idx)}
                      className="text-[11px] font-semibold text-[#18181B] underline underline-offset-2 hover:text-stone-600"
                    >
                      Hacer portada
                    </button>
                  ) : (
                    <span className="text-[11px] text-stone-500">Principal</span>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleRemoveImage(url)}
                    aria-label={`Quitar foto ${idx + 1}`}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    <span>Quitar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bloque 2: Datos principales */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[#18181B]">
          Datos de la prenda
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Nombre */}
          <div className="sm:col-span-2">
            <label
              htmlFor="prod-name"
              className="block text-xs font-semibold text-[#18181B]"
            >
              Nombre *
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej.: Remera Oversize Algodón Peinado Negra"
              className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none"
            />
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500">
              <span>
                Enlace público:{" "}
                <code className="rounded bg-[#FAF9F6] px-1.5 py-0.5 text-stone-700">
                  /producto/{previewSlug}
                </code>
              </span>
              {mode === "edit" && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-stone-600">
                  <input
                    type="checkbox"
                    checked={!keepExistingSlug}
                    onChange={(e) => setKeepExistingSlug(!e.target.checked)}
                    className="rounded border-stone-300 accent-[#18181B]"
                  />
                  <span>Regenerar enlace con el nuevo nombre</span>
                </label>
              )}
            </div>
          </div>

          {/* Precio */}
          <div>
            <label
              htmlFor="prod-price"
              className="block text-xs font-semibold text-[#18181B]"
            >
              Precio en ARS (sin centavos) *
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-stone-500">
                $
              </span>
              <input
                id="prod-price"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                required
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                placeholder="25000"
                className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-3.5 pl-8 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none"
              />
            </div>
            {numericPrice > 0 && (
              <p className="mt-1.5 text-xs text-stone-600">
                Se muestra como{" "}
                <strong className="text-[#18181B]">
                  {formatPriceARS(numericPrice)}
                </strong>
                {cashDiscountPercent > 0 && (
                  <>
                    {" "}
                    · Efectivo/transf. ({cashDiscountPercent}% OFF):{" "}
                    <strong>
                      {formatPriceARS(getCashDiscountPrice(numericPrice))}
                    </strong>
                  </>
                )}
              </p>
            )}
          </div>

          {/* Sección */}
          <div>
            <span className="block text-xs font-semibold text-[#18181B]">
              Sección *
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {PRODUCT_SECTIONS.map((item) => {
                const active = section === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setSection(item.value)}
                    className={`rounded-lg py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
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
          </div>

          {/* Categoría */}
          <div className="sm:col-span-2">
            <label
              htmlFor="prod-category"
              className="block text-xs font-semibold text-[#18181B]"
            >
              Categoría *
            </label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {PRODUCT_CATEGORIES.map((cat) => {
                const active = categorySelect === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategorySelect(cat.value)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? "bg-[#18181B] text-white"
                        : "border border-stone-300 bg-white text-[#18181B] hover:border-[#18181B]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setCategorySelect("otra")}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  categorySelect === "otra"
                    ? "bg-[#18181B] text-white"
                    : "border border-stone-300 bg-white text-[#18181B] hover:border-[#18181B]"
                }`}
              >
                Otra categoría
              </button>
            </div>

            {categorySelect === "otra" && (
              <input
                id="prod-category"
                type="text"
                required
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Ej.: buzos, vestidos, camisas, calzado..."
                className="mt-2.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none sm:max-w-sm"
              />
            )}
          </div>

          {/* Descripción */}
          <div className="sm:col-span-2">
            <label
              htmlFor="prod-description"
              className="block text-xs font-semibold text-[#18181B]"
            >
              Descripción
            </label>
            <textarea
              id="prod-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contá tela, calce, detalles y cuidados para que el cliente decida con confianza."
              className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Bloque 3: Talles flexibles */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#18181B]">
              Talles disponibles
            </h2>
            <p className="mt-0.5 text-xs text-stone-600">
              Tocá los talles disponibles o agregá talles numéricos /
              personalizados.
            </p>
          </div>
          {sizes.length > 0 && (
            <button
              type="button"
              onClick={() => setSizes([])}
              className="text-xs font-medium text-stone-600 underline underline-offset-4 hover:text-[#18181B]"
            >
              Limpiar talles
            </button>
          )}
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
              Estándar
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ALPHA_SIZES.map((s) => {
                const selected = sizes.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSize(s)}
                    className={`min-h-[40px] min-w-[48px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                      selected
                        ? "border-[#18181B] bg-[#18181B] text-white"
                        : "border-stone-300 bg-white text-[#18181B] hover:border-[#18181B]"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
              Jeans / Pantalones
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PANTS_SIZES.map((s) => {
                const selected = sizes.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSize(s)}
                    className={`min-h-[40px] min-w-[48px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                      selected
                        ? "border-[#18181B] bg-[#18181B] text-white"
                        : "border-stone-300 bg-white text-[#18181B] hover:border-[#18181B]"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
              Niños
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {KIDS_SIZES.map((s) => {
                const selected = sizes.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSize(s)}
                    className={`min-h-[40px] min-w-[48px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                      selected
                        ? "border-[#18181B] bg-[#18181B] text-white"
                        : "border-stone-300 bg-white text-[#18181B] hover:border-[#18181B]"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Agregar talle numérico o personalizado */}
          <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
            <input
              type="text"
              value={customSize}
              onChange={(e) => setCustomSize(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustomSize();
                }
              }}
              placeholder="Agregar otro talle (ej. 34, 50, 16, 3XL)"
              className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none sm:max-w-xs"
            />
            <button
              type="button"
              onClick={handleAddCustomSize}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#18181B] transition-colors hover:border-[#18181B]"
            >
              <PlusIcon className="h-3.5 w-3.5" />
              <span>Agregar talle</span>
            </button>
          </div>

          {sizes.length > 0 && (
            <div className="rounded-xl bg-[#FAF9F6] p-3 text-xs text-stone-700">
              <span className="font-semibold text-[#18181B]">
                Seleccionados ({sizes.length}):
              </span>{" "}
              {sizes.join(" · ")}
            </div>
          )}
        </div>
      </section>

      {/* Bloque 4: Visibilidad y stock */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[#18181B]">
          Disponibilidad y portada
        </h2>

        <div className="mt-4 space-y-3">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-[#18181B]"
            />
            <div>
              <span className="block text-sm font-semibold text-[#18181B]">
                En stock
              </span>
              <span className="block text-xs text-stone-600">
                Si lo desactivás, la prenda se muestra marcada como &ldquo;Sin
                stock&rdquo; y deshabilita la reserva por WhatsApp.
              </span>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-[#18181B]"
            />
            <div>
              <span className="block text-sm font-semibold text-[#18181B]">
                Prenda destacada
              </span>
              <span className="block text-xs text-stone-600">
                Aparece en la grilla de &ldquo;Prendas destacadas&rdquo; de la
                portada principal.
              </span>
            </div>
          </label>
        </div>
      </section>

      {/* Acciones finales */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => void handleCancel()}
          disabled={isSaving || isUploading}
          className="rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#18181B] transition-colors hover:border-[#18181B] disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={isSaving || isUploading}
          className="rounded-xl bg-[#18181B] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving
            ? "Guardando..."
            : mode === "edit"
              ? "Guardar cambios"
              : "Publicar prenda"}
        </button>
      </div>
    </form>
  );
}
