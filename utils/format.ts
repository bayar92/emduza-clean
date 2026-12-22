
const ULAANBAATAR_OFFSET_MS = 8 * 60 * 60 * 1000;

export function formatDate(value: Date | string | number): string {
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return '';
  return new Date(time + ULAANBAATAR_OFFSET_MS)
    .toISOString()
    .slice(0, 10)
    .replaceAll('-', '.');
}

export function publicPath(path: string | null | undefined): string {
  if (!path) return '';
  if (/^(https?|blob|data):/.test(path)) return path;
  const p = path.replace(/^\/?public[/\\]/, '');
  return p.startsWith('/') ? p : `/${p}`;
}

export function pageWindow(current: number, total: number): (number | null)[] {
  const pages: (number | null)[] = [];
  let previous = 0;
  for (let n = 1; n <= total; n++) {
    const near = Math.abs(n - current) <= 1;
    if (n !== 1 && n !== total && !near) continue;
    if (n - previous === 2) pages.push(n - 1);
    else if (n - previous > 2) pages.push(null);
    pages.push(n);
    previous = n;
  }
  return pages;
}
