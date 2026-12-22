import FooterNavBar from '@/components/FooterNavBar';
import PageHeader, { type Tab } from '@/components/PageHeader';
import TopNavBar from '@/components/TopNavBar';
import { categoryValues } from '@/utils/newsCategories';
import { prisma } from '@/utils/prisma';
import NewsListClient from './NewsListClient';

export const NEWS_TABS: Tab[] = [
  { href: '/medee', label: 'Бүх мэдээ' },
  { href: '/medee/huraldaanii-toim', label: 'Хуралдааны тойм' },
  { href: '/medee/technikiin-khoroo', label: 'Техникийн хороо' },
  { href: '/medee/hynalt-unelgee', label: 'Хяналт, үнэлгээ' },
];

/** Shared by /medee and its category pages. */
export default async function NewsListPage({
  title,
  description,
  href,
  category,
}: {
  title: string;
  description: string;
  /** This page's own address (selects the tab). */
  href: string;
  /** Only show news of this category; everything when left out. */
  category?: string;
}) {
  const news = await prisma.news.findMany({
    where: category ? { category: { in: categoryValues(category) } } : undefined,
    orderBy: { date: 'desc' },
    select: { id: true, title: true, slug: true, coverImage: true, date: true, category: true },
  });

  return (
    <>
      <TopNavBar />
      <PageHeader
        title={title}
        description={description}
        crumbs={category ? [{ label: 'Мэдээ мэдээлэл', href: '/medee' }] : []}
        tabs={NEWS_TABS}
        current={href}
      />
      <div className="wrap min-h-[50vh] py-10 md:py-16">
        <NewsListClient
          showCategory={!category}
          news={news.map((n) => ({ ...n, date: n.date.toISOString() }))}
        />
      </div>
      <FooterNavBar />
    </>
  );
}
