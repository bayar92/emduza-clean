import AboutPage, { TextWithLinks } from '@/components/AboutPage';
import RichText from '@/components/RichText';
import { prisma } from '@/utils/prisma';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ажлын алба | ЭМДҮЗ' };

export default async function Page() {
  const intro = await prisma.aaIntroduction.findFirst();

  return (
    <AboutPage
      href="/ajliin-alba-taniltsuulga"
      title="Ажлын алба"
      description="ЭМДҮЗ-ийн ажлын албаны танилцуулга."
    >
      <TextWithLinks>
        <RichText html={intro?.content} className="max-w-[760px]" emptyText="Ажлын албаны мэдээлэл хараахан ороогүй байна." />
      </TextWithLinks>
    </AboutPage>
  );
}
