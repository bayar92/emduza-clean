import ReportsPage from '../ReportsPage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Үйл ажиллагааны тайлан | ЭМДҮЗ' };

export default function UilAjillagaaPage() {
  return (
    <ReportsPage
      href="/taillan/uil-ajillagaa"
      type="activity"
      title="Үйл ажиллагааны тайлан"
      description="ЭМДҮЗ-ийн жилийн үйл ажиллагааны тайлан."
    />
  );
}
