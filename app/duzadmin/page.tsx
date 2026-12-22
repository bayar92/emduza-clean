'use client';

import Link from 'next/link';
import useSWR from 'swr';
import { FiArrowRight, FiBookOpen, FiFileText, FiPlus, FiUsers, FiVideo } from 'react-icons/fi';
import AdminPage from '@/components/admin/AdminPage';
import withAuth from '@/components/withAuth';
import { formatDate } from '@/utils/format';
import { jsonFetcher } from '@/utils/swr';

type NewsItem = { id: number; title: string; slug: string; date: string };
type Submission = {
  id: number;
  name: string;
  topicTitle: string | null;
  message: string | null;
  createdAt: string;
};

const list = <T,>(data: T[] | undefined): T[] => (Array.isArray(data) ? data : []);

const AdminDashboard = () => {
  const { data: news } = useSWR<NewsItem[]>('/api/news', jsonFetcher);
  const { data: members } = useSWR<unknown[]>('/api/members', jsonFetcher);
  const { data: videos } = useSWR<{ totalVideos: number }>('/api/video?page=1&limit=1', jsonFetcher);
  const { data: docs } = useSWR<{ currentCommittee: number }>('/api/standingCommittee?page=1&limit=1', jsonFetcher);
  const { data: feedback } = useSWR<Submission[]>('/api/feedback', jsonFetcher);

  const counts = [
    { href: '/duzadmin/medee', label: 'Мэдээ', value: news && list(news).length, icon: FiFileText, tone: 'bg-brand-100 text-brand-600' },
    { href: '/duzadmin/shiidwer', label: 'Баримт бичиг', value: docs?.currentCommittee, icon: FiBookOpen, tone: 'bg-tide-100 text-tide-700' },
    { href: '/duzadmin/VideoMedee', label: 'Видео', value: videos?.totalVideos, icon: FiVideo, tone: 'bg-leaf-100 text-leaf-700' },
    { href: '/duzadmin/emduzGishuud', label: 'Гишүүн', value: members && list(members).length, icon: FiUsers, tone: 'bg-brand-100 text-brand-600' },
  ];
  const latestNews = [...list(news)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const latestFeedback = list(feedback).slice(0, 5);

  return (
    <AdminPage
      title="Эхлэл"
      description="Сайтын агуулгын тойм"
      actions={
        <Link href="/duzadmin/medeeNemeh" className="btn-primary">
          <FiPlus size={17} aria-hidden="true" />
          Мэдээ нэмэх
        </Link>
      }
    >
      <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {counts.map(({ href, label, value, icon: Icon, tone }) => (
          <li key={href}>
            <Link href={href} className="card-link group flex h-full flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 md:p-5">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${tone}`}>
                <Icon size={21} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[28px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-slate-900">
                  {value ?? '–'}
                </span>
                <span className="mt-1.5 block text-[15px] leading-tight text-slate-600 group-hover:text-brand-700">{label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Recent title="Сүүлийн мэдээ" href="/duzadmin/medee" empty={news ? 'Мэдээ хараахан алга.' : ''}>
          {latestNews.map((n) => (
            <li key={n.id}>
              <Link
                href={`/duzadmin/medeeNemeh?slug=${n.slug}`}
                className="group flex items-baseline justify-between gap-4 py-3"
              >
                <span className="truncate text-[15px] font-medium text-slate-900 group-hover:text-brand-700">
                  {n.title}
                </span>
                <span className="shrink-0 text-[14px] tabular-nums text-slate-500">{formatDate(n.date)}</span>
              </Link>
            </li>
          ))}
        </Recent>

        <Recent title="Ирсэн санал" href="/duzadmin/sanalHuselt" empty={feedback ? 'Санал хараахан ирээгүй.' : ''}>
          {latestFeedback.map((s) => (
            <li key={s.id} className="flex items-baseline justify-between gap-4 py-3">
              <span className="truncate text-[15px] text-slate-600">
                <span className="font-medium text-slate-900">{s.name}</span>{' '}
                {s.message ?? s.topicTitle}
              </span>
              <span className="shrink-0 text-[14px] tabular-nums text-slate-500">{formatDate(s.createdAt)}</span>
            </li>
          ))}
        </Recent>
      </div>
    </AdminPage>
  );
};

function Recent({
  title,
  href,
  empty,
  children,
}: {
  title: string;
  href: string;
  empty: string;
  children: React.ReactNode[];
}) {
  return (
    <section className="card min-w-0 p-5 shadow-[var(--shadow-card)] md:p-6">
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-slate-900">{title}</h2>
        <Link href={href} className="link">
          Бүгд <FiArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {children.length > 0 ? (
        <ul className="divide-y divide-slate-200">{children}</ul>
      ) : (
        <p className="py-4 text-[15px] text-slate-500">{empty}</p>
      )}
    </section>
  );
}

export default withAuth(AdminDashboard);
