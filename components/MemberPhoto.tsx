import KnotMark from './KnotMark';
import Photo from './Photo';
import { publicPath } from '@/utils/format';

/** 3:4 portrait; the knot when no photo has been uploaded. */
export default function MemberPhoto({
  src,
  name,
  sizes,
  eager,
  className = 'rounded-2xl',
}: {
  src: string | null | undefined;
  name: string;
  sizes: string;
  /** Load at once: for photos visible without scrolling. */
  eager?: boolean;
  /** Corner radius, for photos that sit inside a card. */
  className?: string;
}) {
  const url = publicPath(src);
  const knot = (
    <span className="absolute inset-0 flex items-center justify-center text-white">
      <KnotMark tone="current" className="w-2/5" />
    </span>
  );
  return (
    <div className={`relative aspect-[3/4] w-full overflow-hidden bg-linear-to-br from-brand-100 to-tide-100 ${className}`}>
      {url ? (
        <Photo
          src={url}
          alt={name}
          fallback={knot}
          sizes={sizes}
          loading={eager ? 'eager' : undefined}
          className="object-cover object-top"
        />
      ) : (
        knot
      )}
    </div>
  );
}
