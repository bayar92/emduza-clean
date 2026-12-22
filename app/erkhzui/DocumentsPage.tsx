import FileList from '@/components/FileList';
import FooterNavBar from '@/components/FooterNavBar';
import PageHeader, { type Tab } from '@/components/PageHeader';
import TopNavBar from '@/components/TopNavBar';
import { prisma } from '@/utils/prisma';
import { documentRow } from './documentRow';

const TABS: Tab[] = [
  { href: '/erkhzui', label: 'Бүгд' },
  { href: '/erkhzui/shiidwer', label: 'УИХ, Байнгын хорооны шийдвэр' },
  { href: '/erkhzui/togtool', label: 'Засгийн газрын тогтоол' },
  { href: '/erkhzui/emduz-togtool', label: 'ЭМДҮЗ-ийн тогтоолууд' },
];

/** Shared by /erkhzui and its category pages. */
export default async function DocumentsPage({
  title,
  description,
  href,
  category,
}: {
  title: string;
  description: string;
  /** This page's own address (selects the tab). */
  href: string;
  /** Stored category to filter by; everything when left out. */
  category?: string;
}) {
  const docs = await prisma.stCommittee.findMany({
    where: category ? { category } : undefined,
    orderBy: { Date: 'desc' },
  });

  return (
    <>
      <TopNavBar />
      <PageHeader
        title={title}
        description={description}
        crumbs={category ? [{ label: 'Эрх зүй', href: '/erkhzui' }] : []}
        tabs={TABS}
        current={href}
      />
      <div className="wrap min-h-[50vh] py-10 md:py-14">
        <p className="mb-5 text-[16px] text-slate-600">
          Нийт <strong className="font-semibold tabular-nums text-slate-900">{docs.length}</strong> баримт бичиг
        </p>
        <FileList
          rows={docs.map((d) => documentRow(d, !category))}
          emptyText="Энэ хэсэгт баримт бичиг хараахан алга."
        />
      </div>
      <FooterNavBar />
    </>
  );
}
