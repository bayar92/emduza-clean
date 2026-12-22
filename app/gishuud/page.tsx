import AboutPage from '@/components/AboutPage';
import MemberPhoto from '@/components/MemberPhoto';
import RichText from '@/components/RichText';
import { prisma } from '@/utils/prisma';
import { FiChevronDown } from 'react-icons/fi';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Зөвлөлийн гишүүд | ЭМДҮЗ' };

// `position` is what the admin form stores.
const GROUPS = [
  { position: 'Засгийн газрын төлөөлөл', title: 'Засгийн газрыг төлөөлсөн гишүүд', tone: 'bg-brand-100 text-brand-800' },
  { position: 'Даатгуулагчийн төлөөлөл', title: 'Даатгуулагчийг төлөөлсөн гишүүд', tone: 'bg-tide-100 text-tide-700' },
  { position: 'Ажил олгогчийн төлөөлөл', title: 'Ажил олгогчийг төлөөлсөн гишүүд', tone: 'bg-leaf-100 text-leaf-700' },
];

export default async function Page() {
  const members = await prisma.members.findMany({ orderBy: { id: 'asc' } });

  return (
    <AboutPage
      href="/gishuud"
      title="Зөвлөлийн гишүүд"
      description={`Зөвлөлийн бүрэлдэхүүн, нийт ${members.length} гишүүн.`}
    >
      {members.length === 0 && (
        <p className="text-[16px] text-slate-500">Гишүүдийн мэдээлэл хараахан ороогүй байна.</p>
      )}
      <div className="space-y-16 md:space-y-20">
        {GROUPS.map((g, gi) => {
          const group = members.filter((m) => m.position === g.position);
          if (group.length === 0) return null;
          return (
            <section key={g.position}>
              <h2 className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[22px] font-semibold tracking-[-0.015em] text-slate-900 md:text-[28px]">
                {g.title}
                <span className={`badge tabular-nums tracking-normal ${g.tone}`}>{group.length} гишүүн</span>
              </h2>
              <ul className="mt-6 grid items-start gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
                {group.map((m, i) => (
                  // On a phone the photo stands beside the name, so nine members
                  // do not turn into nine screens of portraits.
                  <li
                    key={m.id}
                    className="card grid grid-cols-[112px_1fr] items-center overflow-hidden shadow-[var(--shadow-card)] sm:block"
                  >
                    <MemberPhoto
                      className=""
                      src={m.image}
                      name={m.name ?? ''}
                      eager={gi === 0 && i < 4}
                      sizes="(min-width: 1240px) 280px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 112px"
                    />
                    <h3 className="p-4 text-[18px] font-semibold leading-snug tracking-[-0.01em] text-slate-900 sm:pb-0 md:px-5">
                      {m.name}
                    </h3>
                    <Bio
                      parts={[
                        { label: 'Намтар', html: m.parlament },
                        { label: 'Байгууллага', html: m.company },
                        { label: 'Боловсрол', html: m.education },
                      ]}
                    />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </AboutPage>
  );
}

/** The editor saves "<p></p>" for a field that was left empty. */
const hasText = (html: string) => /<img/i.test(html) || html.replace(/<[^>]*>|&nbsp;/g, '').trim() !== '';

function Bio({ parts }: { parts: { label: string; html: string }[] }) {
  const filled = parts.filter((p) => p.html && hasText(p.html));
  if (filled.length === 0) return null;
  return (
    <details className="group col-span-2 border-t border-slate-200 px-4 py-3 sm:border-t-0 sm:pb-5 sm:pt-2 md:px-5">
      <summary className="inline-flex list-none items-center gap-1 text-[15px] font-medium text-brand-600 hover:text-brand-800 [&::-webkit-details-marker]:hidden">
        Дэлгэрэнгүй
        <FiChevronDown
          size={16}
          aria-hidden="true"
          className="transition-transform duration-150 group-open:rotate-180"
        />
      </summary>
      <div className="mt-4 space-y-5 border-t border-slate-200 pt-4">
        {filled.map((p) => (
          <div key={p.label}>
            <h4 className="mb-1 text-[14px] text-slate-500">{p.label}</h4>
            <RichText html={p.html} className="rich-sm" />
          </div>
        ))}
      </div>
    </details>
  );
}
