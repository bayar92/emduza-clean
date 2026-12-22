'use client';

import { useState, type ReactNode } from 'react';
import Image, { type ImageProps } from 'next/image';

/**
 * next/image filling its box, with something to show when the file cannot be
 * loaded (deleted from the volume, or not on this machine) instead of the
 * browser's broken-picture icon.
 */
export default function Photo({ fallback, alt, ...image }: Omit<ImageProps, 'fill'> & { fallback: ReactNode }) {
  const [failed, setFailed] = useState<ImageProps['src'] | null>(null);
  if (failed === image.src) return fallback;
  return <Image {...image} alt={alt} fill onError={() => setFailed(image.src)} />;
}
