import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import NewsThumb from '@/components/NewsThumb';
import { formatDate } from '@/utils/format';

type NewsItem = {
  id: number;
  slug: string;
  coverImage: string;
  title: string;
  date: Date;
};

export default function LatestNewsSidebar({ list }: { list: NewsItem[] }) {
  if (list.length === 0) return null;
  return (
    <section className="rounded-2xl bg-brand-50 p-5 md:p-6">
      <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-slate-900">Сүүлийн мэдээ</h2>
      <ul className="mt-3 divide-y divide-brand-100">
        {list.map((item) => (
          <li key={item.id}>
            <Link href={`/medee/${item.slug}`} className="group flex items-start gap-4 py-4">
              <div className="min-w-0 flex-1">
                <p className="line-clamp-3 text-[15px] font-medium leading-snug text-slate-900 group-hover:text-brand-700">
                  {item.title}
                </p>
                <time dateTime={item.date.toISOString()} className="mt-1 block text-[13.5px] tabular-nums text-slate-500">
                  {formatDate(item.date)}
                </time>
              </div>
              <div className="relative h-[60px] w-[80px] shrink-0 overflow-hidden rounded-lg bg-brand-100">
                <NewsThumb src={item.coverImage} sizes="80px" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/medee" className="link mt-3">
        Бүх мэдээ <FiArrowRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}
