import { CATEGORY_HURALDAAN } from '@/utils/newsCategories';
import NewsListPage from '../NewsListPage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Хуралдааны тойм | ЭМДҮЗ' };

export default function HuraldaaniiToimPage() {
  return (
    <NewsListPage
      href="/medee/huraldaanii-toim"
      category={CATEGORY_HURALDAAN}
      title="Хуралдааны тойм"
      description="ЭМДҮЗ-ийн хуралдаан, хуралдааны тойм мэдээлэл."
    />
  );
}
