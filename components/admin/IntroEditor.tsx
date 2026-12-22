'use client';

import { useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import dynamic from 'next/dynamic';
import { FiExternalLink } from 'react-icons/fi';
import withAuth from '@/components/withAuth';
import { apiError } from '@/utils/apiError';
import { jsonFetcher } from '@/utils/swr';
import AdminPage from './AdminPage';
import { useNotice } from './useNotice';

const TiptapEditor = dynamic(() => import('@/components/TiptapEditor'), { ssr: false });

/** Edits a page that is one block of text (the two "танилцуулга" pages). */
function IntroEditor({
  title,
  api,
  publicHref,
}: {
  title: string;
  /** Endpoint: GET one record, POST to create it, PUT to change it. */
  api: string;
  publicHref: string;
}) {
  const { data, isLoading, error, mutate } = useSWR<{ id: number; content: string } | null>(
    api,
    jsonFetcher,
    { revalidateOnFocus: false }
  );

  // Seed the editor once per loaded record (no effect needed).
  const [content, setContent] = useState('');
  const [seededId, setSeededId] = useState<number | null>(null);
  const dataId = data?.id ?? null;
  if (dataId !== seededId) {
    setSeededId(dataId);
    setContent(data?.content ?? '');
  }

  const [saving, setSaving] = useState(false);
  const { notice, ok, fail, clear } = useNotice();

  const save = async () => {
    clear();
    setSaving(true);
    try {
      if (dataId) await axios.put(api, { content });
      else await axios.post(api, { content });
      await mutate();
      ok('Хадгалагдлаа. Сайтад шинэчлэгдсэн.');
    } catch (err) {
      fail(apiError(err, 'Хадгалж чадсангүй. Дахин оролдоно уу.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage
      title={title}
      width="max-w-4xl"
      loading={isLoading}
      notice={notice ?? (error ? { tone: 'error', message: 'Мэдээлэл татаж чадсангүй. Хуудсаа дахин ачаална уу.' } : null)}
      actions={
        <>
          <a href={publicHref} target="_blank" className="btn-ghost">
            <FiExternalLink size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Сайт дээр үзэх</span>
            <span className="sr-only sm:hidden">Сайт дээр үзэх</span>
          </a>
          {/* Saving over text that failed to load would wipe it. */}
          <button type="button" onClick={save} disabled={saving || !!error} className="btn-primary">
            {saving ? 'Хадгалж байна…' : 'Хадгалах'}
          </button>
        </>
      }
    >
      <TiptapEditor content={content} setContent={setContent} tall />
    </AdminPage>
  );
}

export default withAuth(IntroEditor);
