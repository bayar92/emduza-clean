import FileList from '@/components/FileList';
import FooterNavBar from '@/components/FooterNavBar';
import PageHeader, { type Tab } from '@/components/PageHeader';
import TopNavBar from '@/components/TopNavBar';
import { prisma } from '@/utils/prisma';

const TABS: Tab[] = [
  { href: '/taillan/sankhuu', label: 'Санхүүгийн тайлан' },
  { href: '/taillan/uil-ajillagaa', label: 'Үйл ажиллагааны тайлан' },
];

/** Shared by the two report pages. */
export default async function ReportsPage({
  title,
  description,
  href,
  type,
}: {
  title: string;
  description: string;
  href: string;
  type: 'financial' | 'activity';
}) {
  const reports = await prisma.report.findMany({
    where: { type },
    orderBy: { year: 'desc' },
  });

  return (
    <>
      <TopNavBar />
      <PageHeader title={title} description={description} tabs={TABS} current={href} />
      <div className="wrap min-h-[50vh] py-10 md:py-14">
        <FileList
          rows={reports.map((r) => ({
            id: r.id,
            lead: `${r.year} он`,
            title: r.title,
            url: r.filename ? `/uploads/reports/${encodeURIComponent(r.filename)}` : null,
          }))}
          emptyText="Энэ хэсэгт тайлан хараахан алга."
        />
      </div>
      <FooterNavBar />
    </>
  );
}
