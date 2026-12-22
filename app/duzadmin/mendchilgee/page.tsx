'use client';

import { useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import dynamic from 'next/dynamic';
import AdminPage from '@/components/admin/AdminPage';
import { ImagePicker } from '@/components/admin/pickers';
import { useNotice } from '@/components/admin/useNotice';
import withAuth from '@/components/withAuth';
import { apiError } from '@/utils/apiError';
import { publicPath } from '@/utils/format';
import { jsonFetcher } from '@/utils/swr';

const TiptapEditor = dynamic(() => import('@/components/TiptapEditor'), { ssr: false });

type Greeting = { id: number; name: string | null; company: string; image: string } | null;

const Mendchilgee = () => {
  const { data, isLoading, error, mutate } = useSWR<Greeting>('/api/mend', jsonFetcher, {
    revalidateOnFocus: false,
  });

  // Seed the form once per loaded record (no effect needed).
  const [text, setText] = useState('');
  const [name, setName] = useState('');
  const [seededId, setSeededId] = useState<number | null>(null);
  const dataId = data?.id ?? null;
  if (dataId !== seededId) {
    setSeededId(dataId);
    setName(data?.name ?? '');
    setText(data?.company ?? '');
  }

  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const { notice, ok, fail, clear } = useNotice();

  const pickImage = (file: File) => {
    if (image) URL.revokeObjectURL(image.url);
    setImage({ file, url: URL.createObjectURL(file) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clear();
    setSaving(true);
    try {
      const body = new FormData();
      body.append('company', text);
      body.append('name', name);
      if (image) body.append('image', image.file);
      if (dataId) await axios.put('/api/mend', body);
      else await axios.post('/api/mend', body);
      await mutate();
      setImage(null);
      ok('Хадгалагдлаа. Сайтад шинэчлэгдсэн.');
    } catch (err) {
      fail(apiError(err, 'Хадгалж чадсангүй. Дахин оролдоно уу.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage
      title="Даргын мэндчилгээ"
      loading={isLoading}
      notice={notice ?? (error ? { tone: 'error', message: 'Мэдээлэл татаж чадсангүй. Хуудсаа дахин ачаална уу.' } : null)}
      actions={
        <button type="submit" form="greeting-form" disabled={saving || !!error} className="btn-primary">
          {saving ? 'Хадгалж байна…' : 'Хадгалах'}
        </button>
      }
    >
      <form id="greeting-form" onSubmit={handleSubmit} className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0 space-y-6">
          <div>
            <label htmlFor="chair-name" className="label">
              Даргын нэр
            </label>
            <input
              id="chair-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field sm:max-w-[420px]"
            />
          </div>
          <div>
            <p className="label">Мэндчилгээ</p>
            <TiptapEditor content={text} setContent={setText} tall />
          </div>
        </div>
        <div className="max-w-[260px] max-lg:order-first">
          <ImagePicker
            label="Зураг"
            hint="Босоо зураг тохиромжтой. JPEG, PNG эсвэл WebP, 10MB хүртэл."
            aspect="aspect-[3/4]"
            preview={image?.url ?? (data?.image ? publicPath(data.image) : null)}
            onChange={pickImage}
          />
        </div>
      </form>
    </AdminPage>
  );
};

export default withAuth(Mendchilgee);
