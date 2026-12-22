'use client';

import useSWR from 'swr';
import TopNavView from './TopNavView';
import type { CustomMenuPage } from '@/utils/menuPages';
import { jsonFetcher } from '@/utils/swr';

export default function TopNavBarClient() {
  const { data } = useSWR<CustomMenuPage[]>('/api/menuPages', jsonFetcher, {
    fallbackData: [],
    revalidateOnFocus: false,
  });
  return <TopNavView customPages={Array.isArray(data) ? data : []} />;
}
