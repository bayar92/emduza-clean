'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import axios from 'axios';
import AdminPage from '@/components/admin/AdminPage';
import { ImagePicker } from '@/components/admin/pickers';
import { useNotice } from '@/components/admin/useNotice';
import TiptapEditor from '@/components/TiptapEditor';
import withAuth from '@/components/withAuth';
import { apiError } from '@/utils/apiError';
import { publicPath } from '@/utils/format';
import { forget, jsonFetcher } from '@/utils/swr';

type Member = {
  id: number;
  position: string;
  name: string;
  parlament: string;
  education: string;
  company: string;
  image: string | null;
};

// Stored as text and matched by the public page: do not reword.
const POSITIONS = ['Засгийн газрын төлөөлөл', 'Даатгуулагчийн төлөөлөл', 'Ажил олгогчийн төлөөлөл'];
const LIST = '/duzadmin/emduzGishuud';

const MemberForm = () => {
  const router = useRouter();
  // Only the id travels in the address. The whole record used to, and a long
  // bio made the address too long for the server to accept.
  const idParam = useSearchParams().get('id');
  const { data, isLoading, error } = useSWR<Member[]>(idParam ? '/api/members' : null, jsonFetcher, {
    revalidateOnFocus: false,
  });
  const member = data?.find((m) => String(m.id) === idParam);

  const [form, setForm] = useState({
    position: POSITIONS[0],
    name: '',
    parlament: '',
    education: '',
    company: '',
  });
  const [seededId, setSeededId] = useState<number | null>(null);
  if (member && member.id !== seededId) {
    setSeededId(member.id);
    setForm({
      position: member.position,
      name: member.name,
      parlament: member.parlament,
      education: member.education,
      company: member.company,
    });
  }

  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const { notice, fail, clear } = useNotice();

  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const pickImage = (file: File) => {
    if (image) URL.revokeObjectURL(image.url);
    setImage({ file, url: URL.createObjectURL(file) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clear();
    if (!idParam && !image) {
      fail('Гишүүний зургийг сонгоно уу.');
      return;
    }
    setSaving(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value));
      if (image) body.append('image', image.file);
      if (idParam) await axios.put(`/api/members?id=${idParam}`, body);
      else await axios.post('/api/members', body);
      void forget('/api/members');
      router.push(LIST);
    } catch (err) {
      fail(apiError(err, 'Хадгалж чадсангүй. Дахин оролдоно уу.'));
      setSaving(false);
    }
  };

  const missing = !!idParam && !isLoading && !member;

  return (
    <AdminPage
      title={idParam ? 'Гишүүний мэдээлэл засах' : 'Гишүүн нэмэх'}
      back={LIST}
      loading={isLoading}
      notice={
        notice ??
        (missing
          ? { tone: 'error', message: error ? 'Мэдээлэл татаж чадсангүй.' : 'Ийм гишүүн олдсонгүй.' }
          : null)
      }
      actions={
        <button type="submit" form="member-form" disabled={saving || missing} className="btn-primary">
          {saving ? 'Хадгалж байна…' : 'Хадгалах'}
        </button>
      }
    >
      {!missing && (
        <form id="member-form" onSubmit={handleSubmit} className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_260px]">
          <div className="min-w-0 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="member-name" className="label">
                  Овог нэр
                </label>
                <input
                  id="member-name"
                  value={form.name}
                  onChange={(e) => set('name')(e.target.value)}
                  required
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="member-position" className="label">
                  Төлөөлөл
                </label>
                <select
                  id="member-position"
                  value={form.position}
                  onChange={(e) => set('position')(e.target.value)}
                  className="field"
                >
                  {POSITIONS.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                  {!POSITIONS.includes(form.position) && <option>{form.position}</option>}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="member-parlament" className="label">
                Албан тушаал
              </label>
              <input
                id="member-parlament"
                value={form.parlament}
                onChange={(e) => set('parlament')(e.target.value)}
                required
                className="field"
              />
              <p className="hint">Жишээ: Монгол Улсын Их Хурлын гишүүн</p>
            </div>
            <div>
              <p className="label">Байгууллага, ажлын байр</p>
              <TiptapEditor content={form.company} setContent={set('company')} />
            </div>
            <div>
              <p className="label">Боловсрол</p>
              <TiptapEditor content={form.education} setContent={set('education')} />
            </div>
          </div>
          <div className="max-w-[260px] max-lg:order-first">
            <ImagePicker
              label="Хөрөг зураг"
              hint="Босоо зураг тохиромжтой. JPEG, PNG эсвэл WebP, 10MB хүртэл."
              aspect="aspect-[3/4]"
              preview={image?.url ?? (member?.image ? publicPath(member.image) : null)}
              onChange={pickImage}
            />
          </div>
        </form>
      )}
    </AdminPage>
  );
};

// Remount per address, so going from "edit" to "add" starts with an empty form.
const Gishuud = () => <MemberForm key={useSearchParams().get('id') ?? 'new'} />;

export default withAuth(Gishuud);
