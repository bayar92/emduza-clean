import IntroEditor from '@/components/admin/IntroEditor';

export default function Page() {
  return (
    <IntroEditor
      title="Ажлын албаны танилцуулга"
      api="/api/aaIntroduction"
      publicHref="/ajliin-alba-taniltsuulga"
    />
  );
}
