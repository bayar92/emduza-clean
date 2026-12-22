'use client';

import { useState, type ReactNode } from 'react';
import Image, { type ImageProps } from 'next/image';

export default function Photo({ fallback, alt, ...image }: Omit<ImageProps, 'fill'> & { fallback: ReactNode }) {
  const [failed, setFailed] = useState<ImageProps['src'] | null>(null);
  if (failed === image.src) return fallback;
  return <Image {...image} alt={alt} fill onError={() => setFailed(image.src)} />;
}
