import FileList from './FileList';
import SectionHeading from './SectionHeading';
import { documentRow } from '@/app/erkhzui/documentRow';
import { prisma } from '@/utils/prisma';

/** The newest legal documents on the home page. */
export default async function RecentDocuments() {
  const docs = await prisma.stCommittee
    .findMany({ orderBy: { Date: 'desc' }, take: 6 })
    .catch((err) => {
      console.error('RecentDocuments fetch failed:', err);
      return [];
    });

  if (docs.length === 0) return null;

  return (
    <section className="bg-brand-50 py-20 md:py-28">
      <div className="wrap">
        <SectionHeading title="Сүүлийн баримт бичиг" href="/erkhzui" />
        <div className="mt-8">
          <FileList rows={docs.map((d) => documentRow(d))} emptyText="" />
        </div>
      </div>
    </section>
  );
}
