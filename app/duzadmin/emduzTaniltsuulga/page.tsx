import IntroEditor from '@/components/admin/IntroEditor';

export default function Page() {
  return <IntroEditor title="ЭМДҮЗ танилцуулга" api="/api/introduction" publicHref="/taniltsuulga" />;
}
