import DocumentsPage from '../DocumentsPage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Засгийн газрын тогтоол | ЭМДҮЗ' };

export default function TogtoolPage() {
  return (
    <DocumentsPage
      href="/erkhzui/togtool"
      category="Засгийн газрын тогтоол"
      title="Засгийн газрын тогтоол"
      description="Засгийн газрын тогтоолууд."
    />
  );
}
