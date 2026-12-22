import { CATEGORY_TEKHNIK } from '@/utils/newsCategories';
import NewsListPage from '../NewsListPage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Техникийн хороо | ЭМДҮЗ' };

export default function TechniikiinKhorooPage() {
  return (
    <NewsListPage
      href="/medee/technikiin-khoroo"
      category={CATEGORY_TEKHNIK}
      title="Техникийн хороо"
      description="Техникийн хорооны мэдээлэл."
    />
  );
}
