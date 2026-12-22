import AboutPage, { TextWithLinks } from '@/components/AboutPage';
import RichText from '@/components/RichText';
import { prisma } from '@/utils/prisma';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Танилцуулга | ЭМДҮЗ' };

export default async function Page() {
  const intro = await prisma.introduction.findFirst();

  return (
    <AboutPage
      href="/taniltsuulga"
      title="ЭМДҮЗ танилцуулга"
      description="Эрүүл мэндийн даатгалын үндэсний зөвлөлийн тухай."
    >
      <TextWithLinks>
        <RichText html={intro?.content} className="max-w-[760px]" emptyText="Танилцуулга хараахан ороогүй байна." />
      </TextWithLinks>
    </AboutPage>
  );
}
