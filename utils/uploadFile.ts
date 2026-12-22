import { writeFile, mkdir } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { getUploadDir } from "./uploadDir";

// Nothing on the site is shown wider than this.
const MAX_IMAGE_EDGE = 2000;
const RESIZABLE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * Camera photos arrive at 6000×4000 and the server then has to decode all 24
 * megapixels every time it makes a smaller copy for a visitor. Shrink them once,
 * here. Anything already small enough, or that sharp cannot read, is kept
 * byte for byte.
 */
async function shrinkImage(buffer: Buffer): Promise<Buffer> {
  try {
    const image = sharp(buffer);
    const { width = 0, height = 0 } = await image.metadata();
    if (Math.max(width, height) <= MAX_IMAGE_EDGE) return buffer;
    return await image
      .rotate() // apply the camera's EXIF orientation before metadata is dropped
      .resize({ width: MAX_IMAGE_EDGE, height: MAX_IMAGE_EDGE, fit: "inside" })
      .toBuffer();
  } catch {
    return buffer;
  }
}

/**
 * Saves an uploaded file outside of public/ and returns a URL path (/uploads/...).
 * All /uploads/... requests are handled by app/uploads/[...slug]/route.ts,
 * which bypasses nginx static file serving — fixing 404s in Docker/production.
 *
 * In production the target directory MUST be on a persistent volume — see
 * getUploadDir() in ./uploadDir for how it is resolved.
 */
export async function saveUploadedFile(
  file: File,
  subDir: string,
  prefix: string
): Promise<string> {
  const bytes = await file.arrayBuffer();
  let buffer: Buffer = Buffer.from(bytes);
  if (RESIZABLE_TYPES.has(file.type)) buffer = await shrinkImage(buffer);

  // Sanitize filename: keep only safe characters
  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const fileName = `${prefix}-${Date.now()}-${safeFileName}`;

  const targetDir = path.join(getUploadDir(), subDir);
  await mkdir(targetDir, { recursive: true });

  await writeFile(path.join(targetDir, fileName), buffer);

  // Return URL path — served by app/uploads/[...slug]/route.ts
  return `/uploads/${subDir}/${fileName}`;
}
