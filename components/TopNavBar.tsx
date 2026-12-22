import TopNavView from './TopNavView';
import { getMenuPages } from '@/utils/menuPagesServer';

export default async function TopNavBar() {
  const customPages = await getMenuPages();
  return <TopNavView customPages={customPages} />;
}
