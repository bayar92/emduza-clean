import { mutate } from 'swr';

export async function jsonFetcher<T = unknown>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const error = new Error(`Request failed: ${res.status}`);
    (error as Error & { status?: number }).status = res.status;
    throw error;
  }
  return res.json() as Promise<T>;
}

export const forget = (endpoint: string) =>
  mutate((key) => typeof key === 'string' && key.startsWith(endpoint), undefined, { revalidate: true });
