'use client';

import useSWR from 'swr';
import FooterView from './FooterView';
import { DEFAULT_CONTACT, type ContactInfoData } from '@/utils/contact';
import { jsonFetcher } from '@/utils/swr';

export default function FooterNavBarClient() {
  const { data } = useSWR<ContactInfoData>('/api/contact', jsonFetcher, {
    fallbackData: DEFAULT_CONTACT,
    revalidateOnFocus: false,
  });
  return <FooterView contact={data ?? DEFAULT_CONTACT} />;
}
