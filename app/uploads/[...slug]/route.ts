import { NextRequest, NextResponse } from 'next/server';
import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import { Readable } from 'stream';
import path from 'path';
import { getUploadDir } from '@/utils/uploadDir';

export const dynamic = 'force-dynamic';

const MIME_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jfif: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  mp4: 'video/mp4',
  webm: 'video/webm',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

/**
 * Resolve `requestedPath` against `baseDir` and verify the result is still
 * inside `baseDir`. Returns the safe absolute path, or `null` if the requested
 * path escapes the base (path traversal attempt or absolute path injection).
 */
function safeResolve(baseDir: string, ...segments: string[]): string | null {
  const resolvedBase = path.resolve(baseDir);
  const resolved = path.resolve(resolvedBase, ...segments);
  // Path must be the base itself or contained inside it (with separator).
  if (
    resolved !== resolvedBase &&
    !resolved.startsWith(resolvedBase + path.sep)
  ) {
    return null;
  }
  return resolved;
}

async function findFile(...candidates: string[]) {
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return { path: candidate, size: info.size };
    } catch {
      // not here — try the next location
    }
  }
  return null;
}

type ByteRange = { start: number; end: number };

/**
 * Parses a single `Range: bytes=…` header. `null` means "serve the whole
 * file" (no header, or a form we do not support such as several ranges) and
 * `'invalid'` means the range lies outside the file (416).
 */
function parseRange(header: string | null, size: number): ByteRange | 'invalid' | null {
  const match = header ? /^bytes=(\d*)-(\d*)$/.exec(header.trim()) : null;
  if (!match || (match[1] === '' && match[2] === '')) return null;

  let start: number;
  let end: number;
  if (match[1] === '') {
    // "-N": the last N bytes
    const last = Number(match[2]);
    if (last === 0) return 'invalid';
    start = Math.max(size - last, 0);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
  }
  return start >= size || start > end ? 'invalid' : { start, end };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  try {
    const { slug: routeSlug } = await params;

    // Reject any segment containing path separators, absolute prefixes, NUL
    // bytes, or `..` — these are not valid filename components.
    for (const seg of routeSlug) {
      if (
        !seg ||
        seg === '.' ||
        seg === '..' ||
        seg.includes('/') ||
        seg.includes('\\') ||
        seg.includes('\0')
      ) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }
    }

    const lastSeg = routeSlug[routeSlug.length - 1];
    const ext = lastSeg.split('.').pop()?.toLowerCase() ?? '';
    const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';

    const newPath = safeResolve(getUploadDir(), ...routeSlug);
    const legacyPath = safeResolve(
      path.join(process.cwd(), 'public', 'uploads'),
      ...routeSlug
    );

    if (!newPath || !legacyPath) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    // New location first (outside public/), then the legacy public/uploads/
    // for files that shipped with the image.
    const file = await findFile(newPath, legacyPath);
    if (!file) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const range = parseRange(req.headers.get('range'), file.size);
    if (range === 'invalid') {
      return new NextResponse(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${file.size}` },
      });
    }

    // Stream from disk instead of reading the whole file into memory: a single
    // 77MB PDF used to cost ~300MB of RAM per request, and on a small Railway
    // plan a few visitors opening documents or videos were enough to get the
    // process killed.
    const stream = createReadStream(file.path, range ?? undefined);
    const body = Readable.toWeb(stream) as unknown as ReadableStream;
    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
    };

    if (range) {
      headers['Content-Range'] = `bytes ${range.start}-${range.end}/${file.size}`;
      headers['Content-Length'] = String(range.end - range.start + 1);
      return new NextResponse(body, { status: 206, headers });
    }
    headers['Content-Length'] = String(file.size);
    return new NextResponse(body, { headers });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
