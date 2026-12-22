import { cache } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import FooterNavBar from '@/components/FooterNavBar';
import NewsBadge from '@/components/NewsBadge';
import NewsThumb from '@/components/NewsThumb';
import RichText from '@/components/RichText';
import ShareButtons from '@/components/ShareButtons';
import TopNavBar from '@/components/TopNavBar';
import { formatDate } from '@/utils/format';
import { prisma } from '@/utils/prisma';
import LatestNewsSidebar from './LatestNewsSidebar';
import NewsComments from './NewsComments';
import NewsGallery from './NewsGallery';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

const getNews = cache((slug: string) => prisma.news.findUnique({ where: { slug } }));

export async function generateMetadata({ params }: Props) {
  const news = await getNews((await params).slug).catch(() => null);
  return { title: news ? `${news.title} | ЭМДҮЗ` : 'Мэдээ олдсонгүй' };
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const news = await getNews(slug);
  if (!news) notFound();

  const latest = await prisma.news.findMany({
    where: { slug: { not: slug } },
    orderBy: { date: 'desc' },
    take: 5,
    select: { id: true, slug: true, title: true, coverImage: true, date: true },
  });

  return (
    <>
      <TopNavBar />
      <div className="wrap grid gap-x-12 gap-y-16 pb-20 pt-8 md:pb-28 md:pt-12 lg:grid-cols-[minmax(0,1fr)_340px]">
        <article className="min-w-0">
          <p className="text-[14px] text-slate-500 md:text-[15px]">
            <Link href="/medee" className="hover:text-brand-700 hover:underline underline-offset-4">
              Мэдээ мэдээлэл
            </Link>
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
            <NewsBadge category={news.category} />
            <time dateTime={news.date.toISOString()} className="text-[15px] tabular-nums text-slate-500">
              {formatDate(news.date)}
            </time>
          </div>
          {/* Titles here are often a full sentence in capitals: step the size down for those. */}
          <h1
            className={`mt-4 font-semibold tracking-[-0.02em] text-slate-900 break-words ${
              news.title.length > 90
                ? 'text-[22px] leading-[1.28] md:text-[28px]'
                : 'text-[30px] leading-[1.16] md:text-[42px]'
            }`}
          >
            {news.title}
          </h1>
          <div className="mt-4">
            <ShareButtons title={news.title} />
          </div>

          {news.coverImage && (
            <div className="relative mt-6 aspect-[16/10] overflow-hidden rounded-2xl bg-brand-100">
              <NewsThumb
                src={news.coverImage}
                alt={news.title}
                sizes="(min-width: 1240px) 788px, (min-width: 1024px) 66vw, 100vw"
                priority
              />
            </div>
          )}

          <RichText html={news.content} className="mt-10 max-w-[720px]" />

          <NewsGallery images={news.images} />
          <NewsComments newsId={news.id} />
        </article>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <LatestNewsSidebar list={latest} />
        </aside>
      </div>
      <FooterNavBar />
    </>
  );
}
