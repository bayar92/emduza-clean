import Link from 'next/link';
import MemberPhoto from './MemberPhoto';
import SectionHeading from './SectionHeading';
import SnapRow from './SnapRow';
import { prisma } from '@/utils/prisma';

export default async function MembersSection() {
  const members = await prisma.members
    .findMany({
      orderBy: { id: 'asc' },
      select: { id: true, name: true, position: true, image: true },
    })
    .catch((err) => {
      console.error('MembersSection fetch failed:', err);
      return [];
    });

  if (members.length === 0) return null;

  return (
    <section className="wrap py-20 md:py-28">
      <SectionHeading title="Зөвлөлийн гишүүд" href="/gishuud" />
      <div className="mt-8">
        <SnapRow label="Зөвлөлийн гишүүд" className="-mx-2 scroll-px-2 gap-4 px-2 pb-6 pt-1">
          {members.map((m) => (
            <li key={m.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-64px)/5)]">
              <Link href="/gishuud" className="card-link group block h-full overflow-hidden">
                <MemberPhoto src={m.image} name={m.name ?? ''} className="" sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 44vw" />
                <span className="block p-4">
                  <span className="block text-[16px] font-medium leading-snug text-slate-900 group-hover:text-brand-700">
                    {m.name}
                  </span>
                  <span className="mt-1 block text-[14px] leading-snug text-slate-500">{m.position}</span>
                </span>
              </Link>
            </li>
          ))}
        </SnapRow>
      </div>
    </section>
  );
}
