import DocumentsPage from './DocumentsPage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Эрх зүй | ЭМДҮЗ' };

export default function ErkhzuiPage() {
  return (
    <DocumentsPage
      href="/erkhzui"
      title="Эрх зүй"
      description="Хууль, тогтоол, шийдвэрийн баримт бичгүүд."
    />
  );
}
