import "server-only";
import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_FORMATS = ["jpeg", "png", "webp"];

// Validates an uploaded file and converts it to a 1600 px wide WebP.
// Returns { none: true } when no file was chosen, { error } when the file
// is not acceptable, or { buffer } with the processed image.
export async function processBanner(file) {
  if (!file || typeof file === "string" || file.size === 0) {
    return { none: true };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "The image is too large (max 5 MB)." };
  }

  try {
    const input = Buffer.from(await file.arrayBuffer());
    // The file type is read from the content, never from the file name
    const image = sharp(input, { limitInputPixels: 40_000_000 });
    const meta = await image.metadata();
    if (!ALLOWED_FORMATS.includes(meta.format)) {
      return { error: "Use a JPEG, PNG or WebP image." };
    }

    const buffer = await image
      .rotate() // respect the camera orientation
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82 }) // metadata is stripped
      .toBuffer();
    return { buffer };
  } catch {
    return { error: "The file could not be read as an image." };
  }
}
