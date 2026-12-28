/**
 * Convierte un nombre de prenda en un slug limpio, sin tildes ni caracteres especiales.
 * Ej.: "Pantalón Chino Niño (Arena)" -> "pantalon-chino-nino-arena"
 */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

