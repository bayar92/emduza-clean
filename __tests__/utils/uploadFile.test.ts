import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock fs/promises before importing the module under test
vi.mock("fs/promises", () => ({
  mkdir: vi.fn().mockResolvedValue(undefined),
  writeFile: vi.fn().mockResolvedValue(undefined),
}));

import { mkdir, writeFile } from "fs/promises";
import { saveUploadedFile } from "@/utils/uploadFile";
import sharp from "sharp";

function makeFile(name: string, type: string, content = "data"): File {
  return new File([content], name, { type });
}

beforeEach(() => {
  vi.clearAllMocks();
  delete process.env.UPLOAD_DIR;
});

describe("saveUploadedFile", () => {
  it("returns a /uploads URL path", async () => {
    const file = makeFile("photo.jpg", "image/jpeg");
    const result = await saveUploadedFile(file, "news", "abc");
    expect(result).toMatch(/^\/uploads\/news\//);
  });

  it("creates the target directory with mkdir", async () => {
    const file = makeFile("photo.png", "image/png");
    await saveUploadedFile(file, "img/tech", "pfx");
    expect(mkdir).toHaveBeenCalledWith(
      expect.stringContaining("img/tech"),
      { recursive: true }
    );
  });

  it("writes the file buffer to disk", async () => {
    const file = makeFile("clip.mp4", "video/mp4", "videobytes");
    await saveUploadedFile(file, "video", "pfx");
    expect(writeFile).toHaveBeenCalledOnce();
    const [filePath, buffer] = (writeFile as ReturnType<typeof vi.fn>).mock
      .calls[0];
    expect(filePath).toContain("video");
    expect(Buffer.isBuffer(buffer)).toBe(true);
  });

  it("sanitizes unsafe characters in the filename", async () => {
    const file = makeFile("фото зураг!@#$.jpg", "image/jpeg");
    const result = await saveUploadedFile(file, "news", "pfx");
    // Result URL should only contain safe chars after the prefix section
    expect(result).toMatch(/^\/uploads\/news\/pfx-\d+-[a-zA-Z0-9._-]+$/);
  });

  it("uses UPLOAD_DIR env variable when set", async () => {
    process.env.UPLOAD_DIR = "/mnt/data";
    const file = makeFile("a.jpg", "image/jpeg");
    await saveUploadedFile(file, "news", "pfx");
    expect(mkdir).toHaveBeenCalledWith(
      expect.stringContaining("/mnt/data"),
      expect.anything()
    );
    expect(writeFile).toHaveBeenCalledWith(
      expect.stringContaining("/mnt/data"),
      expect.anything()
    );
  });

  it("includes the prefix in the filename", async () => {
    const file = makeFile("img.jpg", "image/jpeg");
    const result = await saveUploadedFile(file, "news", "myprefix");
    expect(result).toContain("myprefix");
  });
});

// Uses the real sharp: whether a photo actually comes out smaller is the point.
describe("saveUploadedFile image downscaling", () => {
  const photo = async (
    width: number,
    height: number,
    format: "jpeg" | "png" = "jpeg",
    orientation?: number
  ) => {
    let image = sharp({ create: { width, height, channels: 3, background: "#3366aa" } });
    if (orientation) image = image.withMetadata({ orientation });
    return image[format]().toBuffer();
  };

  const upload = async (bytes: Buffer, name: string, type: string) => {
    await saveUploadedFile(new File([new Uint8Array(bytes)], name, { type }), "news", "p");
    return (writeFile as ReturnType<typeof vi.fn>).mock.calls[0][1] as Buffer;
  };

  it("shrinks a camera-sized JPEG to fit within 2000px", async () => {
    const written = await upload(await photo(6000, 4000), "a.jpg", "image/jpeg");
    const meta = await sharp(written).metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([2000, 1333, "jpeg"]);
  });

  it("keeps a PNG a PNG", async () => {
    const written = await upload(await photo(1000, 3000, "png"), "tall.png", "image/png");
    const meta = await sharp(written).metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([667, 2000, "png"]);
  });

  it("applies the EXIF rotation, so a portrait phone photo stays portrait", async () => {
    // orientation 6 = stored landscape, to be shown rotated 90°
    const written = await upload(await photo(4000, 3000, "jpeg", 6), "p.jpg", "image/jpeg");
    const meta = await sharp(written).metadata();
    expect([meta.width, meta.height]).toEqual([1500, 2000]);
  });

  it("leaves a small image byte for byte", async () => {
    const original = await photo(800, 600);
    expect((await upload(original, "s.jpg", "image/jpeg")).equals(original)).toBe(true);
  });

  it("keeps the upload unchanged when sharp cannot read it", async () => {
    const junk = Buffer.from("not really an image");
    expect((await upload(junk, "x.jpg", "image/jpeg")).equals(junk)).toBe(true);
  });

  it("does not touch documents or video", async () => {
    const big = await photo(6000, 4000);
    expect((await upload(big, "clip.mp4", "video/mp4")).equals(big)).toBe(true);
  });
});
