'use client';

import { useState } from 'react';
import Link from 'next/link';
import NewsBadge from '@/components/NewsBadge';
import NewsThumb from '@/components/NewsThumb';
import Pager from '@/components/Pager';
import { formatDate } from '@/utils/format';

type NewsItem = {
  id: number;
  title: string;
  slug: string;
  coverImage: string;
  date: string;
  category: string;
};

const ITEMS_PER_PAGE = 12;

export default function NewsListClient({
  news,
  showCategory = true,
}: {
  news: NewsItem[];
  showCategory?: boolean;
}) {
  const [page, setPage] = useState(1);

  if (news.length === 0) {
    return (
      <p className="py-20 text-center text-[16px] text-slate-500">
        Энэ ангилалд мэдээ хараахан алга.
      </p>
    );
  }

  const start = (page - 1) * ITEMS_PER_PAGE;
  const goTo = (n: number) => {
    setPage(n);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {news.slice(start, start + ITEMS_PER_PAGE).map((item, i) => (
          <li key={item.id}>
            <Link href={`/medee/${item.slug}`} className="card-link group flex h-full flex-col overflow-hidden">
              <div className="relative aspect-[3/2] shrink-0 overflow-hidden bg-brand-100">
                <NewsThumb
                  src={item.coverImage}
                  eager={i < 3}
                  sizes="(min-width: 1240px) 376px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-5 md:p-6">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {showCategory && <NewsBadge category={item.category} />}
                  <time dateTime={item.date} className="text-[14px] tabular-nums text-slate-500">
                    {formatDate(item.date)}
                  </time>
                </p>
                <h2 className="mt-3 line-clamp-3 text-[18px] font-medium leading-[1.35] tracking-[-0.005em] text-slate-900 group-hover:text-brand-700">
                  {item.title}
                </h2>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-14">
        <Pager page={page} total={Math.ceil(news.length / ITEMS_PER_PAGE)} onChange={goTo} />
      </div>
    </>
  );
}
