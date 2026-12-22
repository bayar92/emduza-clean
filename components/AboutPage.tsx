import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import FooterNavBar from './FooterNavBar';
import PageHeader, { type Tab } from './PageHeader';
import TopNavBar from './TopNavBar';

const TABS: Tab[] = [
  { href: '/taniltsuulga', label: 'Танилцуулга' },
  { href: '/mendchilgee', label: 'Даргын мэндчилгээ' },
  { href: '/gishuud', label: 'Зөвлөлийн гишүүд' },
  { href: '/ajliin-alba-taniltsuulga', label: 'Ажлын алба' },
];

const RELATED = [
  { href: '/gishuud', label: 'Зөвлөлийн гишүүд' },
  { href: '/erkhzui/emduz-togtool', label: 'ЭМДҮЗ-ийн тогтоолууд' },
  { href: '/taillan/uil-ajillagaa', label: 'Үйл ажиллагааны тайлан' },
  { href: '/sanal-khuselt', label: 'Санал хүсэлт илгээх' },
];

/** Long text on the left, where to go next on the right. */
export function TextWithLinks({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,760px)_minmax(260px,1fr)]">
      <div className="min-w-0">{children}</div>
      <aside className="rounded-2xl bg-brand-50 p-5 md:p-6 lg:sticky lg:top-28 lg:self-start">
        <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-slate-900">Холбоотой хуудас</h2>
        <ul className="mt-2 divide-y divide-brand-100">
          {RELATED.map((r) => (
            <li key={r.href}>
              <Link
                href={r.href}
                className="group flex items-center justify-between gap-4 py-3.5 text-[16px] font-medium leading-snug text-slate-800 hover:text-brand-700"
              >
                {r.label}
                <FiArrowRight
                  size={17}
                  aria-hidden="true"
                  className="shrink-0 text-brand-500 transition-transform duration-150 group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

/** Frame shared by the four "Бидний тухай" pages. */
export default function AboutPage({
  title,
  description,
  href,
  children,
}: {
  title: string;
  description: string;
  /** This page's own address (selects the tab). */
  href: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <TopNavBar />
      <PageHeader
        title={title}
        description={description}
        crumbs={[{ label: 'Бидний тухай' }]}
        tabs={TABS}
        current={href}
      />
      <div className="wrap min-h-[50vh] py-10 md:py-16">{children}</div>
      <FooterNavBar />
    </>
  );
}
