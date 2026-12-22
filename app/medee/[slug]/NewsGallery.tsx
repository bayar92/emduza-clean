import KnotMark from '@/components/KnotMark';
import Photo from '@/components/Photo';
import SnapRow from '@/components/SnapRow';
import { publicPath } from '@/utils/format';

/** Extra photos of a news item. Shown whole, never cropped. */
export default function NewsGallery({ images }: { images: string[] }) {
  const urls = images.map(publicPath).filter(Boolean);
  if (urls.length === 0) return null;
  return (
    <section className="mt-14">
      <h2 className="mb-5 text-[22px] font-semibold tracking-[-0.015em] text-slate-900">Зургууд</h2>
      <SnapRow label="Зургууд" className="gap-3">
        {urls.map((url, i) => (
          <li
            key={url}
            className={`relative aspect-[3/2] shrink-0 snap-start overflow-hidden rounded-2xl bg-brand-100 ${
              urls.length > 1 ? 'w-[88%]' : 'w-full'
            }`}
          >
            <Photo
              src={url}
              alt={`Зураг ${i + 1}`}
              fallback={
                <span className="absolute inset-0 flex items-center justify-center text-white">
                  <KnotMark tone="current" className="h-2/5" />
                </span>
              }
              sizes="(min-width: 1240px) 715px, (min-width: 1024px) 60vw, 88vw"
              className="object-contain"
            />
          </li>
        ))}
      </SnapRow>
    </section>
  );
}
