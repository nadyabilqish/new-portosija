/**
 * Client-side image helpers.
 *
 * Images are resized and re-encoded in the browser before they are uploaded
 * to Supabase Storage. Nothing is stored as a data URL in the database.
 */

const MAX_INPUT_BYTES = 12 * 1024 * 1024;

export const IMAGE_ACCEPT = "image/png,image/jpeg,image/webp,image/avif";
export const ATTACHMENT_ACCEPT =
  "image/png,image/jpeg,image/webp,image/avif,application/pdf";

export interface CompressionOptions {
  maxSize?: number;
  quality?: number;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file could not be read as an image."));
    };
    image.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Your browser could not process that image."));
      },
      type,
      quality,
    );
  });
}

export async function imageFileToBlob(
  file: File,
  { maxSize = 1280, quality = 0.82 }: CompressionOptions = {},
): Promise<Blob> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file (PNG, JPG, WEBP, or AVIF).");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("That image is larger than 12 MB. Choose a smaller file.");
  }

  const image = await loadImage(file);
  const largestSide = Math.max(image.naturalWidth, image.naturalHeight);
  if (!largestSide) throw new Error("That image appears to be empty.");

  const scale = Math.min(1, maxSize / largestSide);
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not process that image.");

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);

  const webp = await canvasToBlob(canvas, "image/webp", quality);
  if (webp.type === "image/webp") return webp;
  return canvasToBlob(canvas, "image/jpeg", quality);
}
