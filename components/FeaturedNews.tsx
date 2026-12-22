import { prisma } from '@/utils/prisma';
import FeaturedNewsClient from './FeaturedNewsClient';

const NEWS_FETCH_LIMIT = 40;

export default async function FeaturedNews() {
  const news = await prisma.news
    .findMany({
      orderBy: { date: 'desc' },
      take: NEWS_FETCH_LIMIT,
      select: {
        id: true,
        title: true,
        slug: true,
        coverImage: true,
        date: true,
        category: true,
      },
    })
    .catch((err) => {
      console.error('FeaturedNews fetch failed:', err);
      return [];
    });

  return (
    <FeaturedNewsClient
      news={news.map((n) => ({ ...n, date: n.date.toISOString() }))}
    />
  );
}
