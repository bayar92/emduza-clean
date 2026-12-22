'use client';

import { useState } from 'react';
import Link from 'next/link';
import NewsBadge from './NewsBadge';
import NewsThumb from './NewsThumb';
import SectionHeading from './SectionHeading';
import { formatDate } from '@/utils/format';
import {
  CATEGORY_HURALDAAN,
  CATEGORY_HYNALT,
  CATEGORY_TEKHNIK,
  sameCategory,
} from '@/utils/newsCategories';

export type NewsItem = {
  id: string | number;
  title: string;
  slug: string;
  coverImage: string;
  date: string;
  category: string;
};

const TABS = [
  { label: 'Сүүлийн мэдээ', category: null, href: '/medee' },
  { label: 'ЭМДҮЗ-ийн хуралдаан', category: CATEGORY_HURALDAAN, href: '/medee/huraldaanii-toim' },
  { label: 'Техникийн хороо', category: CATEGORY_TEKHNIK, href: '/medee/technikiin-khoroo' },
  { label: 'Хяналт, үнэлгээ', category: CATEGORY_HYNALT, href: '/medee/hynalt-unelgee' },
] as const;

/** `news` is expected newest first. */
const FeaturedNewsClient = ({ news }: { news: NewsItem[] }) => {
  const [active, setActive] = useState(0);
  const tab = TABS[active];
  const [main, ...side] = news
    .filter((n) => !tab.category || sameCategory(n.category, tab.category))
    .slice(0, 4);

  return (
    <section className="wrap py-20 md:py-28">
      <SectionHeading title="Мэдээ мэдээлэл" href={tab.href} />

      <div role="group" aria-label="Мэдээний ангилал" className="tabs mt-5">
        {TABS.map((t, i) => (
          <button
            key={t.href}
            type="button"
            className="tab"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {!main ? (
        <p className="py-20 text-center text-[16px] text-slate-500">
          Энэ ангилалд мэдээ хараахан алга.
        </p>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <Link
            href={`/medee/${main.slug}`}
            className="card-link group relative block min-h-[420px] bg-brand-700 overflow-hidden md:min-h-[480px]"
          >
            <NewsThumb
              src={main.coverImage}
              sizes="(min-width: 1240px) 720px, (min-width: 1024px) 60vw, 100vw"
              className="transition-transform duration-500 group-hover:scale-[1.03]"
            />
            {/* Keeps the headline readable on any photo. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-brand-900 from-10% via-brand-900/75 via-40% to-transparent to-75%"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 md:p-8">
              <NewsMeta item={main} onDark />
              <h3
                className={`mt-3 line-clamp-4 font-semibold tracking-[-0.015em] text-white md:line-clamp-3 ${
                  main.title.length > 90
                    ? 'text-[19px] leading-[1.3] md:text-[23px]'
                    : 'text-[23px] leading-[1.22] md:text-[30px]'
                }`}
              >
                {main.title}
              </h3>
            </div>
          </Link>

          {side.length > 0 && (
            <ul className="grid content-start gap-3 md:gap-5 lg:content-stretch">
              {side.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/medee/${item.slug}`}
                    className="card-link group flex h-full items-center gap-4 p-3 md:gap-5"
                  >
                    <span className="relative block h-[104px] w-[104px] shrink-0 overflow-hidden rounded-xl bg-brand-100 md:h-[118px] md:w-[132px]">
                      <NewsThumb src={item.coverImage} sizes="132px" />
                    </span>
                    <div className="min-w-0 flex-1 pr-1">
                      <NewsMeta item={item} />
                      <h3 className="mt-2 line-clamp-3 text-[16px] font-medium leading-snug text-slate-900 group-hover:text-brand-700">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
};

const NewsMeta = ({ item, onDark = false }: { item: NewsItem; onDark?: boolean }) => (
  <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
    <NewsBadge category={item.category} />
    <time
      dateTime={item.date}
      className={`text-[14px] tabular-nums ${onDark ? 'text-white/85' : 'text-slate-500'}`}
    >
      {formatDate(item.date)}
    </time>
  </span>
);

export default FeaturedNewsClient;
