'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import axios from 'axios';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import AdminPage, { Empty } from '@/components/admin/AdminPage';
import { useNotice } from '@/components/admin/useNotice';
import NewsThumb from '@/components/NewsThumb';
import Pager from '@/components/Pager';
import NewsBadge from '@/components/NewsBadge';
import { useDialog } from '@/components/useDialog';
import { apiError } from '@/utils/apiError';
import { formatDate } from '@/utils/format';
import { jsonFetcher } from '@/utils/swr';

type NewsItem = {
  id: number;
  title: string;
  slug: string;
  category: string;
  coverImage: string;
  date: string;
};

const PER_PAGE = 12;

export default function Medee() {
  const { confirm, dialog } = useDialog();
  const { notice, ok, fail } = useNotice();
  const { data, isLoading, error, mutate } = useSWR<NewsItem[]>('/api/news', jsonFetcher);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Newest first, the order visitors see.
  const news = useMemo(
    () => [...(Array.isArray(data) ? data : [])].sort((a, b) => b.date.localeCompare(a.date)),
    [data]
  );
  const query = search.trim().toLowerCase();
  const found = query ? news.filter((n) => n.title.toLowerCase().includes(query)) : news;
  const pages = Math.ceil(found.length / PER_PAGE);
  // Deleting the last row of the last page must not leave an empty page.
  const current = Math.min(page, Math.max(1, pages));

  const handleDelete = async (item: NewsItem) => {
    if (!(await confirm(`«${item.title}» мэдээг устгах уу?`))) return;
    try {
      await axios.delete(`/api/news?id=${item.id}`);
      await mutate();
      ok('Мэдээ устлаа.');
    } catch (err) {
      fail(apiError(err, 'Мэдээг устгаж чадсангүй.'));
    }
  };

  return (
    <AdminPage
      title="Мэдээ"
      description={`Нийт ${news.length} мэдээ`}
      loading={isLoading}
      notice={notice ?? (error ? { tone: 'error', message: 'Мэдээний жагсаалтыг татаж чадсангүй.' } : null)}
      actions={
        <Link href="/duzadmin/medeeNemeh" className="btn-primary">
          <FiPlus size={17} aria-hidden="true" />
          Мэдээ нэмэх
        </Link>
      }
    >
      {dialog}
      <input
        type="search"
        aria-label="Гарчгаар хайх"
        placeholder="Гарчгаар хайх"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="field mb-5 sm:max-w-[320px]"
      />

      {found.length === 0 ? (
        <Empty>{query ? 'Ийм гарчигтай мэдээ олдсонгүй.' : 'Мэдээ хараахан алга.'}</Empty>
      ) : (
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {found.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-3">
              <div className="relative hidden h-[60px] w-[90px] shrink-0 overflow-hidden rounded-md bg-slate-100 sm:block">
                <NewsThumb src={item.coverImage} sizes="90px" />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/duzadmin/medeeNemeh?slug=${item.slug}`}
                  className="line-clamp-2 text-[16px] font-medium leading-snug text-slate-900 hover:text-brand-700"
                >
                  {item.title}
                </Link>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-slate-500">
                  <NewsBadge category={item.category} />
                  <span className="tabular-nums">{formatDate(item.date)}</span>
                </p>
              </div>
              <div className="flex shrink-0">
                <Link
                  href={`/duzadmin/medeeNemeh?slug=${item.slug}`}
                  aria-label={`Засах: ${item.title}`}
                  className="btn-icon"
                >
                  <FiEdit2 size={16} />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  aria-label={`Устгах: ${item.title}`}
                  className="btn-icon hover:bg-rose-50 hover:text-rose-700"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8">
        <Pager page={current} total={pages} onChange={setPage} />
      </div>
    </AdminPage>
  );
}
