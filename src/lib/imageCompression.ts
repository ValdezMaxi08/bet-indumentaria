export interface CompressedImageResult {
  blob: Blob;
  extension: "webp" | "jpg";
  mimeType: "image/webp" | "image/jpeg";
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
}

interface CompressOptions {
  maxWidth?: number;
  quality?: number;
  maxTargetBytes?: number;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`No se pudo leer la imagen "${file.name}".`));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function renderToCanvas(
  source: ImageBitmap | HTMLImageElement,
  sourceWidth: number,
  sourceHeight: number,
  maxWidth: number,
): { canvas: HTMLCanvasElement; width: number; height: number } {
  const scale = sourceWidth > maxWidth ? maxWidth / sourceWidth : 1;
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("El navegador no soporta compresión de imágenes con Canvas.");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, height);

  return { canvas, width, height };
}

/**
 * Redimensiona una imagen en el navegador (máx. 1200px de ancho) y la convierte
 * a WebP (~80% de calidad) usando Canvas nativo sin librerías externas.
 * Si supera los ~200 KB realiza una pasada adicional suave para mantener la tienda liviana.
 */
export async function compressImageInBrowser(
  file: File,
  options: CompressOptions = {},
): Promise<CompressedImageResult> {
  const maxWidth = options.maxWidth ?? 1200;
  const initialQuality = options.quality ?? 0.8;
  const maxTargetBytes = options.maxTargetBytes ?? 200 * 1024;

  let source: ImageBitmap | HTMLImageElement;
  let srcWidth: number;
  let srcHeight: number;
  let isBitmap = false;

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      source = bitmap;
      srcWidth = bitmap.width;
      srcHeight = bitmap.height;
      isBitmap = true;
    } catch {
      const img = await loadImageElement(file);
      source = img;
      srcWidth = img.naturalWidth;
      srcHeight = img.naturalHeight;
    }
  } else {
    const img = await loadImageElement(file);
    source = img;
    srcWidth = img.naturalWidth;
    srcHeight = img.naturalHeight;
  }

  try {
    let { canvas, width, height } = renderToCanvas(
      source,
      srcWidth,
      srcHeight,
      maxWidth,
    );

    let mimeType: "image/webp" | "image/jpeg" = "image/webp";
    let extension: "webp" | "jpg" = "webp";
    let blob = await canvasToBlob(canvas, "image/webp", initialQuality);

    // Fallback a JPEG solo si un navegador antiguo no soporta exportar WebP
    if (!blob || blob.type !== "image/webp") {
      mimeType = "image/jpeg";
      extension = "jpg";
      blob = await canvasToBlob(canvas, "image/jpeg", initialQuality);
    }

    if (!blob) {
      throw new Error(`No se pudo comprimir la imagen "${file.name}".`);
    }

    // Ajuste suave si una foto con mucha textura quedó por encima de 200 KB
    if (blob.size > maxTargetBytes) {
      const retryBlob = await canvasToBlob(canvas, mimeType, 0.72);
      if (retryBlob && retryBlob.size < blob.size) {
        blob = retryBlob;
      }
    }

    if (blob.size > maxTargetBytes && width > 960) {
      const smaller = renderToCanvas(source, srcWidth, srcHeight, 960);
      canvas = smaller.canvas;
      width = smaller.width;
      height = smaller.height;
      const smallerBlob = await canvasToBlob(canvas, mimeType, 0.72);
      if (smallerBlob && smallerBlob.size < blob.size) {
        blob = smallerBlob;
      }
    }

    return {
      blob,
      extension,
      mimeType,
      originalSize: file.size,
      compressedSize: blob.size,
      width,
      height,
    };
  } finally {
    if (isBitmap && "close" in source) {
      source.close();
    }
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

