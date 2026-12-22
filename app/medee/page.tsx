import NewsListPage from './NewsListPage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Мэдээ мэдээлэл | ЭМДҮЗ' };

export default function MedeePage() {
  return (
    <NewsListPage
      href="/medee"
      title="Мэдээ мэдээлэл"
      description="Хуралдаан, техникийн хороо, хяналт үнэлгээний сүүлийн үеийн мэдээ."
    />
  );
}
