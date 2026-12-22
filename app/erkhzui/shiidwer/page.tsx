import DocumentsPage from '../DocumentsPage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'УИХ, Байнгын хорооны шийдвэр | ЭМДҮЗ' };

export default function ShiidwerPage() {
  return (
    <DocumentsPage
      href="/erkhzui/shiidwer"
      category="УИХ, Байнгын хорооны шийдвэр"
      title="УИХ, Байнгын хорооны шийдвэр"
      description="Улсын Их Хурлын шийдвэрүүд."
    />
  );
}
