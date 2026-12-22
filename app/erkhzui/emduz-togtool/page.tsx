import DocumentsPage from '../DocumentsPage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ЭМДҮЗ-ийн тогтоолууд | ЭМДҮЗ' };

export default function EmduzTogtoolPage() {
  return (
    <DocumentsPage
      href="/erkhzui/emduz-togtool"
      category="ЭМДҮЗ-ийн тогтоол"
      title="ЭМДҮЗ-ийн тогтоолууд"
      description="Зөвлөлийн тогтоолууд."
    />
  );
}
