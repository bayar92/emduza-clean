import ReportsPage from '../ReportsPage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Санхүүгийн тайлан | ЭМДҮЗ' };

export default function SankhuuPage() {
  return (
    <ReportsPage
      href="/taillan/sankhuu"
      type="financial"
      title="Санхүүгийн тайлан"
      description="ЭМД-ын сангийн санхүүгийн жилийн тайлан."
    />
  );
}
