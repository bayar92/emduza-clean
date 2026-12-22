import FooterView from './FooterView';
import { getContactInfo } from '@/utils/contactServer';

export default async function FooterNavBar() {
  const contact = await getContactInfo();
  return <FooterView contact={contact} />;
}
