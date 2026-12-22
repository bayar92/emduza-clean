'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import axios from 'axios';
import { FiPlus, FiX } from 'react-icons/fi';
import AdminPage from '@/components/admin/AdminPage';
import { ImagePicker } from '@/components/admin/pickers';
import { useNotice } from '@/components/admin/useNotice';
import TiptapEditor from '@/components/TiptapEditor';
import { apiError } from '@/utils/apiError';
import { publicPath } from '@/utils/format';
import { NEWS_CATEGORY_OPTIONS, normalizeCategory } from '@/utils/newsCategories';
import { forget, jsonFetcher } from '@/utils/swr';

type NewsRecord = {
  id: number;
  title: string;
  category: string;
  content: string;
  date: string;
  coverImage: string;
  images: string[];
};

/** A picture chosen in this form and not uploaded yet. */
type Picked = { file: File; url: string };

const LIST = '/duzadmin/medee';
const pick = (file: File): Picked => ({ file, url: URL.createObjectURL(file) });

export default function MedeeNemehClient() {
  const router = useRouter();
  const slug = useSearchParams().get('slug');
  const { notice, fail, clear } = useNotice();
  const { data: record, isLoading, error } = useSWR<NewsRecord | null>(
    slug ? `/api/news?slug=${encodeURIComponent(slug)}` : null,
    jsonFetcher,
    { revalidateOnFocus: false }
  );

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(NEWS_CATEGORY_OPTIONS[0].value);
  const [content, setContent] = useState('');
  const [date, setDate] = useState('');
  const [cover, setCover] = useState<Picked | null>(null);
  const [oldImages, setOldImages] = useState<string[]>([]);
  const [deleteImages, setDeleteImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<Picked[]>([]);
  const [saving, setSaving] = useState(false);

  // Seed the form once per loaded record (no effect needed).
  const [seededId, setSeededId] = useState<number | null>(null);
  if (record?.id && record.id !== seededId) {
    setSeededId(record.id);
    setTitle(record.title);
    // News saved under an old spelling is shown (and re-saved) under the current name.
    setCategory(normalizeCategory(record.category));
    setContent(record.content);
    setDate(record.date ? record.date.split('T')[0] : '');
    setOldImages(record.images || []);
  }

  const missing = !!slug && !isLoading && !record?.id;

  const removeNewImage = (picked: Picked) => {
    URL.revokeObjectURL(picked.url);
    setNewImages((list) => list.filter((p) => p !== picked));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clear();
    if (!content.replace(/<(?!img)[^>]*>|&nbsp;/g, '').trim()) {
      fail('Мэдээний агуулгыг бичнэ үү.');
      return;
    }
    setSaving(true);

    const body = new FormData();
    body.append('title', title);
    body.append('category', category);
    body.append('content', content);
    body.append('date', date);
    if (cover) body.append('coverImage', cover.file);
    newImages.forEach((p) => body.append('images', p.file));
    deleteImages.forEach((img) => body.append('deleteImages', img));
    if (record?.id) body.append('id', String(record.id));

    try {
      if (record?.id) await axios.put('/api/news', body);
      else await axios.post('/api/news', body);
      void forget('/api/news');
      router.push(LIST);
    } catch (err) {
      fail(apiError(err, 'Мэдээг хадгалж чадсангүй. Дахин оролдоно уу.'));
      setSaving(false);
    }
  };

  return (
    <AdminPage
      title={slug ? 'Мэдээ засах' : 'Мэдээ нэмэх'}
      back={LIST}
      loading={isLoading}
      notice={
        notice ??
        (missing
          ? { tone: 'error', message: error ? 'Мэдээг татаж чадсангүй.' : 'Ийм мэдээ олдсонгүй.' }
          : null)
      }
      actions={
        <button type="submit" form="news-form" disabled={saving || missing} className="btn-primary">
          {saving ? 'Хадгалж байна…' : 'Хадгалах'}
        </button>
      }
    >
      {!missing && (
        <form id="news-form" onSubmit={handleSubmit} className="grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0 space-y-6">
            <div>
              <label htmlFor="news-title" className="label">
                Гарчиг
              </label>
              <textarea
                id="news-title"
                rows={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="field text-[18px] font-medium"
              />
            </div>
            <div className="grid gap-6 sm:grid-cols-[1fr_190px]">
              <div>
                <label htmlFor="news-category" className="label">
                  Ангилал
                </label>
                <select
                  id="news-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="field"
                >
                  {NEWS_CATEGORY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                  {!NEWS_CATEGORY_OPTIONS.some((o) => o.value === category) && (
                    <option value={category}>{category}</option>
                  )}
                </select>
              </div>
              <div>
                <label htmlFor="news-date" className="label">
                  Огноо
                </label>
                <input
                  id="news-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="field"
                />
                {!slug && <p className="hint">Хоосон бол өнөөдөр.</p>}
              </div>
            </div>
            <div>
              <p className="label">Агуулга</p>
              <TiptapEditor content={content} setContent={setContent} tall />
            </div>
          </div>

          <div className="space-y-10">
            <ImagePicker
              label="Нүүр зураг"
              hint="Хэвтээ зураг тохиромжтой (1200×800). 10MB хүртэл."
              aspect="aspect-[3/2]"
              preview={cover?.url ?? (record?.coverImage ? publicPath(record.coverImage) : null)}
              onChange={(file) => {
                if (cover) URL.revokeObjectURL(cover.url);
                setCover(pick(file));
              }}
            />

            <div>
              <p className="label">Нэмэлт зургууд</p>
              <ul className="grid grid-cols-3 gap-2">
                {oldImages.map((img) => (
                  <Thumb
                    key={img}
                    src={publicPath(img)}
                    onRemove={() => {
                      setDeleteImages((list) => [...list, img]);
                      setOldImages((list) => list.filter((i) => i !== img));
                    }}
                  />
                ))}
                {newImages.map((p) => (
                  <Thumb key={p.url} src={p.url} onRemove={() => removeNewImage(p)} />
                ))}
                <li>
                  <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border border-dashed border-slate-300 text-slate-500 transition-colors hover:border-brand-500 hover:text-brand-600 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-500">
                    <FiPlus size={20} aria-hidden="true" />
                    <span className="sr-only">Зураг нэмэх</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files ?? []);
                        setNewImages((list) => [...list, ...files.map(pick)]);
                        e.target.value = '';
                      }}
                      className="sr-only"
                    />
                  </label>
                </li>
              </ul>
              <p className="hint">Мэдээний доор харагдана.</p>
            </div>
          </div>
        </form>
      )}
    </AdminPage>
  );
}

function Thumb({ src, onRemove }: { src: string; onRemove: () => void }) {
  return (
    <li className="relative aspect-square">
      <Image src={src} alt="" fill sizes="100px" unoptimized className="rounded-lg bg-slate-100 object-cover" />
      <button
        type="button"
        onClick={onRemove}
        aria-label="Зургийг хасах"
        className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-700 shadow-[var(--shadow-pop)] hover:text-rose-700"
      >
        <FiX size={15} />
      </button>
    </li>
  );
}
