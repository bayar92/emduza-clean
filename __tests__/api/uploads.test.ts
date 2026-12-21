import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import type { NextRequest } from "next/server";

// Real files in a throw-away directory: the route's job is to stream from disk,
// so mocking fs would test nothing.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "uploads-route-"));
const CONTENT = Buffer.from("0123456789abcdefghij"); // 20 bytes

let GET: typeof import("@/app/uploads/[...slug]/route").GET;
const previousUploadDir = process.env.UPLOAD_DIR;

beforeAll(async () => {
  process.env.UPLOAD_DIR = dir;
  fs.mkdirSync(path.join(dir, "reports"), { recursive: true });
  fs.writeFileSync(path.join(dir, "reports", "doc.pdf"), CONTENT);
  fs.writeFileSync(path.join(dir, "reports", "empty.pdf"), "");
  GET = (await import("@/app/uploads/[...slug]/route")).GET;
});

afterAll(() => {
  if (previousUploadDir === undefined) delete process.env.UPLOAD_DIR;
  else process.env.UPLOAD_DIR = previousUploadDir;
  fs.rmSync(dir, { recursive: true, force: true });
});

const get = (slug: string[], range?: string) =>
  GET(
    new Request("http://localhost/uploads/" + slug.join("/"), {
      headers: range ? { range } : {},
    }) as NextRequest,
    { params: Promise.resolve({ slug }) }
  );

const bodyOf = async (res: Response) => Buffer.from(await res.arrayBuffer());

describe("GET /uploads/*", () => {
  it("serves the whole file with its type and length", async () => {
    const res = await get(["reports", "doc.pdf"]);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/pdf");
    expect(res.headers.get("content-length")).toBe("20");
    expect(res.headers.get("accept-ranges")).toBe("bytes");
    expect(res.headers.get("cache-control")).toContain("immutable");
    expect(await bodyOf(res)).toEqual(CONTENT);
  });

  it("serves an empty file", async () => {
    const res = await get(["reports", "empty.pdf"]);
    expect(res.status).toBe(200);
    expect((await bodyOf(res)).length).toBe(0);
  });

  it("answers a byte range with 206 and only those bytes (video seeking)", async () => {
    const res = await get(["reports", "doc.pdf"], "bytes=5-9");
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe("bytes 5-9/20");
    expect(res.headers.get("content-length")).toBe("5");
    expect((await bodyOf(res)).toString()).toBe("56789");
  });

  it("supports open-ended and suffix ranges", async () => {
    const open = await get(["reports", "doc.pdf"], "bytes=15-");
    expect(open.status).toBe(206);
    expect((await bodyOf(open)).toString()).toBe("fghij");

    const suffix = await get(["reports", "doc.pdf"], "bytes=-3");
    expect(suffix.status).toBe(206);
    expect(suffix.headers.get("content-range")).toBe("bytes 17-19/20");
    expect((await bodyOf(suffix)).toString()).toBe("hij");
  });

  it("clamps a range that runs past the end of the file", async () => {
    const res = await get(["reports", "doc.pdf"], "bytes=18-999");
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe("bytes 18-19/20");
    expect((await bodyOf(res)).toString()).toBe("ij");
  });

  it("rejects a range that starts beyond the file with 416", async () => {
    const res = await get(["reports", "doc.pdf"], "bytes=50-60");
    expect(res.status).toBe(416);
    expect(res.headers.get("content-range")).toBe("bytes */20");
  });

  it("ignores range forms it does not support and serves the whole file", async () => {
    const res = await get(["reports", "doc.pdf"], "bytes=0-1,5-6");
    expect(res.status).toBe(200);
    expect(await bodyOf(res)).toEqual(CONTENT);
  });

  it("returns 404 for a file that does not exist", async () => {
    expect((await get(["reports", "missing.pdf"])).status).toBe(404);
  });

  it("returns 404 for a directory", async () => {
    expect((await get(["reports"])).status).toBe(404);
  });

  it("refuses path traversal", async () => {
    expect((await get(["..", "etc", "passwd"])).status).toBe(404);
    expect((await get(["reports", "..%2F..%2Fx"])).status).toBe(404);
  });
});
