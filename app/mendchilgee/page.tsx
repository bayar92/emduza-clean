import AboutPage from '@/components/AboutPage';
import MemberPhoto from '@/components/MemberPhoto';
import RichText from '@/components/RichText';
import { prisma } from '@/utils/prisma';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Даргын мэндчилгээ | ЭМДҮЗ' };

const ROLES = [
  'Монгол Улсын Их Хурлын гишүүн',
  'Монгол Улсын Засгийн газрын гишүүн',
  'Эрүүл мэндийн сайд',
  'ЭМДҮЗ-ийн дарга',
];

export default async function Page() {
  const greeting = await prisma.mend.findFirst();

  return (
    <AboutPage
      href="/mendchilgee"
      title="Даргын мэндчилгээ"
      description="ЭМДҮЗ-ийн даргын албан ёсны мэндчилгээ."
    >
      {greeting ? (
        <div className="grid gap-x-16 gap-y-10 md:grid-cols-[300px_1fr]">
          <div className="card max-w-[300px] self-start overflow-hidden shadow-[var(--shadow-card)] md:sticky md:top-28">
            <MemberPhoto src={greeting.image} name={greeting.name ?? 'Дарга'} sizes="300px" className="" eager />
            <div className="p-5 md:p-6">
            <p className="text-[20px] font-semibold leading-snug tracking-[-0.01em] text-slate-900">
              {greeting.name}
            </p>
            <ul className="mt-2 space-y-1 text-[15px] leading-snug text-slate-600">
              {ROLES.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            </div>
          </div>
          <RichText html={greeting.company} className="max-w-[680px]" />
        </div>
      ) : (
        <p className="text-[16px] text-slate-500">Мэндчилгээ хараахан ороогүй байна.</p>
      )}
    </AboutPage>
  );
}
