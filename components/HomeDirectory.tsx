import Link from 'next/link';
import type { IconType } from 'react-icons';
import { FiArrowUpRight, FiBarChart2, FiBookOpen, FiCreditCard, FiFileText, FiInfo, FiUsers } from 'react-icons/fi';
import { prisma } from '@/utils/prisma';

type Entry = {
  label: string;
  text: string;
  href: string;
  icon: IconType;
  /** Icon colours: a step of the logo's blue-to-green gradient. */
  tone: string;
  /** How much there is in the section; left out when it could not be read. */
  count?: number;
  unit?: string;
  external?: boolean;
};

/** The number, or undefined when the database is unreachable. */
const count = (query: Promise<number>) =>
  query.catch((err) => {
    console.error('HomeDirectory count failed:', err);
    return undefined;
  });

const BLUE = 'bg-brand-100 text-brand-600';
const TIDE = 'bg-tide-100 text-tide-700';
const GREEN = 'bg-leaf-100 text-leaf-700';

/** The site's main sections, with how much there is in each. */
export default async function HomeDirectory() {
  const [documents, news, members, reports] = await Promise.all([
    count(prisma.stCommittee.count()),
    count(prisma.news.count()),
    count(prisma.members.count()),
    count(prisma.report.count()),
  ]);

  const entries: Entry[] = [
    { label: 'Эрх зүй', text: 'Хууль, тогтоол, шийдвэр', href: '/erkhzui', icon: FiBookOpen, tone: BLUE, count: documents, unit: 'баримт' },
    { label: 'Мэдээ мэдээлэл', text: 'Хуралдаан, техникийн хороо, хяналт', href: '/medee', icon: FiFileText, tone: TIDE, count: news, unit: 'мэдээ' },
    { label: 'Тайлан', text: 'Санхүү ба үйл ажиллагаа', href: '/taillan/sankhuu', icon: FiBarChart2, tone: GREEN, count: reports, unit: 'тайлан' },
    { label: 'Зөвлөлийн гишүүд', text: 'Бүрэлдэхүүн, төлөөлөл', href: '/gishuud', icon: FiUsers, tone: BLUE, count: members, unit: 'гишүүн' },
    { label: 'Бидний тухай', text: 'Танилцуулга, чиг үүрэг', href: '/taniltsuulga', icon: FiInfo, tone: TIDE },
    { label: 'Шилэн данс', text: 'Санхүүгийн ил тод байдал', href: 'https://shilendans.gov.mn/organization/4984', icon: FiCreditCard, tone: GREEN, external: true },
  ];

  return (
    <section aria-label="Үндсэн хэсгүүд" className="wrap relative z-10 -mt-20 md:-mt-24">
      <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3">
        {entries.map((e) => (
          <li key={e.href}>
            <DirectoryLink entry={e} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function DirectoryLink({ entry }: { entry: Entry }) {
  const cls = 'card-link group block h-full p-4 md:p-6';
  const Icon = entry.icon;
  const body = (
    <>
      <span className="flex items-start justify-between gap-3">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full md:h-[52px] md:w-[52px] ${entry.tone}`}>
          <Icon size={22} aria-hidden="true" />
        </span>
        {entry.count !== undefined && (
          <span className="text-right">
            <span className="block text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-slate-900 md:text-[34px]">
              {entry.count}
            </span>
            <span className="mt-1 block text-[13px] leading-none text-slate-500">{entry.unit}</span>
          </span>
        )}
        {entry.external && <FiArrowUpRight size={20} aria-hidden="true" className="text-slate-400" />}
      </span>
      <span className="mt-5 block text-[16px] font-semibold leading-snug tracking-[-0.01em] text-slate-900 group-hover:text-brand-700 md:mt-6 md:text-[20px]">
        {entry.label}
      </span>
      <span className="mt-1 block text-[14px] leading-snug text-slate-500 md:text-[15px]">{entry.text}</span>
    </>
  );
  return entry.external ? (
    <a href={entry.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <Link href={entry.href} className={cls}>
      {body}
    </Link>
  );
}
