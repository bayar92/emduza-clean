import { CATEGORY_HYNALT } from '@/utils/newsCategories';
import NewsListPage from '../NewsListPage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Хяналт, үнэлгээ | ЭМДҮЗ' };

export default function HynaltUnelgeePage() {
  return (
    <NewsListPage
      href="/medee/hynalt-unelgee"
      category={CATEGORY_HYNALT}
      title="Хяналт, үнэлгээ"
      description="Хяналт, үнэлгээний талаарх мэдээлэл."
    />
  );
}
