import KnotMark from './KnotMark';
import Photo from './Photo';
import { publicPath } from '@/utils/format';

/** News photo filling its (relatively positioned) box; the knot when there is none. */
export default function NewsThumb({
  src,
  alt = '',
  sizes,
  priority,
  eager,
  className = '',
}: {
  src: string | null | undefined;
  alt?: string;
  sizes: string;
  priority?: boolean;
  /** Load at once: for pictures visible without scrolling. */
  eager?: boolean;
  className?: string;
}) {
  const url = publicPath(src);
  const knot = (
    <span className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-brand-100 to-tide-100 text-white">
      <KnotMark tone="current" className="h-1/2" />
    </span>
  );
  if (!url) return knot;
  return (
    <Photo
      src={url}
      alt={alt}
      fallback={knot}
      sizes={sizes}
      priority={priority}
      loading={eager && !priority ? 'eager' : undefined}
      className={`object-cover ${className}`}
    />
  );
}
