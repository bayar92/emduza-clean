'use client';

import { useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import AdminPage, { Empty } from '@/components/admin/AdminPage';
import { FilePicker } from '@/components/admin/pickers';
import { useNotice } from '@/components/admin/useNotice';
import Pager from '@/components/Pager';
import { useDialog } from '@/components/useDialog';
import { apiError } from '@/utils/apiError';
import { formatDate, publicPath } from '@/utils/format';
import { jsonFetcher } from '@/utils/swr';

type VideoItem = { id: number; title: string; videoPath: string; createdAt: string };
type VideoListResponse = { videos: VideoItem[]; totalVideos: number };

const PER_PAGE = 6;

export default function VideoMedee() {
  const { confirm, dialog } = useDialog();
  const { notice, ok, fail, clear } = useNotice();
  const [page, setPage] = useState(1);
  const { data, isLoading, error, mutate } = useSWR<VideoListResponse>(
    `/api/video?page=${page}&limit=${PER_PAGE}`,
    jsonFetcher,
    { keepPreviousData: true }
  );
  const videos = data?.videos ?? [];
  const total = data?.totalVideos ?? 0;

  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [video, setVideo] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clear();
    if (!video) {
      fail('Видео файлаа сонгоно уу.');
      return;
    }
    setSaving(true);
    try {
      const form = new FormData();
      form.append('title', title);
      form.append('video', video);
      await axios.post('/api/video', form);
      setTitle('');
      setVideo(null);
      setAdding(false);
      ok('Видео нэмэгдлээ.');
      if (page === 1) await mutate();
      else setPage(1);
    } catch (err) {
      fail(apiError(err, 'Видеог нэмж чадсангүй. Дахин оролдоно уу.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: VideoItem) => {
    if (!(await confirm(`«${item.title}» видеог устгах уу?`))) return;
    try {
      await axios.delete(`/api/video?id=${item.id}`);
      // That was the last one on this page: show the page before it.
      if (videos.length === 1 && page > 1) setPage(page - 1);
      else await mutate();
      ok('Видео устлаа.');
    } catch (err) {
      fail(apiError(err, 'Видеог устгаж чадсангүй.'));
    }
  };

  return (
    <AdminPage
      title="Видео мэдээ"
      description={`Нийт ${total} видео`}
      loading={isLoading && !data}
      notice={notice ?? (error ? { tone: 'error', message: 'Видеоны жагсаалтыг татаж чадсангүй.' } : null)}
      actions={
        !adding && (
          <button type="button" onClick={() => setAdding(true)} className="btn-primary">
            <FiPlus size={17} aria-hidden="true" />
            Видео нэмэх
          </button>
        )
      }
    >
      {dialog}
      {adding && (
        <form onSubmit={handleSubmit} className="card mb-10 space-y-5 p-6">
          <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-slate-900">Шинэ видео</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="video-title" className="label">
                Гарчиг
              </label>
              <input
                id="video-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
                className="field"
              />
            </div>
            <FilePicker
              label="Видео файл"
              hint="MP4 эсвэл MOV, 500MB хүртэл."
              accept="video/*"
              file={video}
              onChange={setVideo}
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Хуулж байна…' : 'Хадгалах'}
            </button>
            <button type="button" onClick={() => setAdding(false)} disabled={saving} className="btn-ghost">
              Болих
            </button>
          </div>
        </form>
      )}

      {videos.length === 0 ? (
        <Empty>Видео хараахан алга.</Empty>
      ) : (
        <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
          {videos.map((item) => (
            <li key={item.id}>
              <video
                key={item.videoPath}
                src={`${publicPath(item.videoPath)}#t=0.5`}
                controls
                preload="metadata"
                className="aspect-video w-full rounded-2xl bg-slate-900 object-contain"
              />
              <div className="mt-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[16px] font-medium leading-snug text-slate-900">{item.title}</p>
                  <p className="mt-0.5 text-[14px] tabular-nums text-slate-500">{formatDate(item.createdAt)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  aria-label={`Устгах: ${item.title}`}
                  className="btn-icon -mt-1.5 hover:bg-rose-50 hover:text-rose-700"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-10">
        <Pager page={page} total={Math.ceil(total / PER_PAGE)} onChange={setPage} />
      </div>
    </AdminPage>
  );
}
