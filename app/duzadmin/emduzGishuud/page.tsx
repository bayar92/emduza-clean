'use client';

import { useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import axios from 'axios';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import AdminPage, { Empty } from '@/components/admin/AdminPage';
import { useNotice } from '@/components/admin/useNotice';
import NewsThumb from '@/components/NewsThumb';
import { useDialog } from '@/components/useDialog';
import withAuth from '@/components/withAuth';
import { apiError } from '@/utils/apiError';
import { jsonFetcher } from '@/utils/swr';

type Member = {
  id: number;
  name: string;
  position: string;
  parlament: string;
  image: string | null;
};

const EmduzGishuud = () => {
  const { confirm, dialog } = useDialog();
  const { notice, ok, fail } = useNotice();
  const { data, isLoading, error, mutate } = useSWR<Member[]>('/api/members', jsonFetcher);
  const [search, setSearch] = useState('');

  const members = Array.isArray(data) ? data : [];
  const found = members.filter((m) => m.name.toLowerCase().includes(search.trim().toLowerCase()));

  const handleDelete = async (m: Member) => {
    if (!(await confirm(`«${m.name}» гишүүнийг устгах уу?`))) return;
    try {
      await axios.delete(`/api/members?id=${m.id}`);
      await mutate();
      ok('Гишүүн устлаа.');
    } catch (err) {
      fail(apiError(err, 'Гишүүнийг устгаж чадсангүй.'));
    }
  };

  return (
    <AdminPage
      title="Зөвлөлийн гишүүд"
      description={`Нийт ${members.length} гишүүн`}
      loading={isLoading}
      notice={notice ?? (error ? { tone: 'error', message: 'Гишүүдийн жагсаалтыг татаж чадсангүй.' } : null)}
      actions={
        <Link href="/duzadmin/gishuud" className="btn-primary">
          <FiPlus size={17} aria-hidden="true" />
          Гишүүн нэмэх
        </Link>
      }
    >
      {dialog}
      <input
        type="search"
        aria-label="Нэрээр хайх"
        placeholder="Нэрээр хайх"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="field mb-5 sm:max-w-[320px]"
      />
      {found.length === 0 ? (
        <Empty>{search ? 'Ийм нэртэй гишүүн олдсонгүй.' : 'Гишүүн хараахан алга.'}</Empty>
      ) : (
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {found.map((m) => (
            <li key={m.id} className="flex items-center gap-4 py-3">
              <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-md bg-slate-100">
                <NewsThumb src={m.image ?? ''} sizes="48px" />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/duzadmin/gishuud?id=${m.id}`}
                  className="text-[16px] font-medium leading-snug text-slate-900 hover:text-brand-700"
                >
                  {m.name}
                </Link>
                <p className="mt-0.5 text-[14px] text-slate-500">{m.position}</p>
              </div>
              <div className="flex shrink-0">
                <Link href={`/duzadmin/gishuud?id=${m.id}`} aria-label={`Засах: ${m.name}`} className="btn-icon">
                  <FiEdit2 size={16} />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(m)}
                  aria-label={`Устгах: ${m.name}`}
                  className="btn-icon hover:bg-rose-50 hover:text-rose-700"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  );
};

export default withAuth(EmduzGishuud);
