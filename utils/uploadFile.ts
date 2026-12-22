import { writeFile, mkdir } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { getUploadDir } from "./uploadDir";

const MAX_IMAGE_EDGE = 2000;
const RESIZABLE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function shrinkImage(buffer: Buffer): Promise<Buffer> {
  try {
    const image = sharp(buffer);
    const { width = 0, height = 0 } = await image.metadata();
    if (Math.max(width, height) <= MAX_IMAGE_EDGE) return buffer;
    return await image
      .rotate() 
      .resize({ width: MAX_IMAGE_EDGE, height: MAX_IMAGE_EDGE, fit: "inside" })
      .toBuffer();
  } catch {
    return buffer;
  }
}

export async function saveUploadedFile(
  file: File,
  subDir: string,
  prefix: string
): Promise<string> {
  const bytes = await file.arrayBuffer();
  let buffer: Buffer = Buffer.from(bytes);
  if (RESIZABLE_TYPES.has(file.type)) buffer = await shrinkImage(buffer);

  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const fileName = `${prefix}-${Date.now()}-${safeFileName}`;

  const targetDir = path.join(getUploadDir(), subDir);
  await mkdir(targetDir, { recursive: true });

  await writeFile(path.join(targetDir, fileName), buffer);

  return `/uploads/${subDir}/${fileName}`;
}
