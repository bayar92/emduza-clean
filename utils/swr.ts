import { mutate } from 'swr';

/**
 * Generic JSON fetcher for SWR. Throws on non-2xx responses so SWR's `error`
 * channel fires instead of swallowing failures into stale-looking data.
 */
export async function jsonFetcher<T = unknown>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const error = new Error(`Request failed: ${res.status}`);
    (error as Error & { status?: number }).status = res.status;
    throw error;
  }
  return res.json() as Promise<T>;
}

/**
 * Drops everything cached for an endpoint (its list and single records). Call
 * it after saving a form that leads back to a list: the list would otherwise
 * show the old values, and opening the record again would fill the form with
 * the text from before the save.
 */
export const forget = (endpoint: string) =>
  mutate((key) => typeof key === 'string' && key.startsWith(endpoint), undefined, { revalidate: true });
