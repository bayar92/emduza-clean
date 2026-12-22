/**
 * Small display helpers shared by server and client components.
 */

// Mongolia is UTC+8 all year round (no daylight saving since 2017).
const ULAANBAATAR_OFFSET_MS = 8 * 60 * 60 * 1000;

/**
 * "2026.12.20", always in Ulaanbaatar time.
 *
 * `toLocaleDateString('mn-MN')` and the local-time getters give a different
 * answer on the server (UTC, no Mongolian locale) than in the browser, which
 * made React throw away and re-render the page ("Hydration failed").
 */
export function formatDate(value: Date | string | number): string {
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return '';
  return new Date(time + ULAANBAATAR_OFFSET_MS)
    .toISOString()
    .slice(0, 10)
    .replaceAll('-', '.');
}

/**
 * Turns a stored file path ("public/uploads/a.png", "uploads/a.png",
 * "/uploads/a.png") into the URL it is served from. Empty stays empty.
 */
export function publicPath(path: string | null | undefined): string {
  if (!path) return '';
  if (/^(https?|blob|data):/.test(path)) return path;
  const p = path.replace(/^\/?public[/\\]/, '');
  return p.startsWith('/') ? p : `/${p}`;
}

/**
 * Page numbers to show in a pager: first, last and the ones around `current`,
 * with `null` where numbers are skipped. pageWindow(6, 20) → 1 … 5 6 7 … 20
 */
export function pageWindow(current: number, total: number): (number | null)[] {
  const pages: (number | null)[] = [];
  let previous = 0;
  for (let n = 1; n <= total; n++) {
    const near = Math.abs(n - current) <= 1;
    if (n !== 1 && n !== total && !near) continue;
    // A gap of exactly one page is shown as that page, not as "…".
    if (n - previous === 2) pages.push(n - 1);
    else if (n - previous > 2) pages.push(null);
    pages.push(n);
    previous = n;
  }
  return pages;
}
