'use client';

import { useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import AdminPage from '@/components/admin/AdminPage';
import { useNotice } from '@/components/admin/useNotice';
import withAuth from '@/components/withAuth';
import { apiError } from '@/utils/apiError';
import { CONTACT_LIMITS, DEFAULT_CONTACT, type ContactInfoData } from '@/utils/contact';
import { jsonFetcher } from '@/utils/swr';

const HolbooBarih = () => {
  const { data, isLoading, error, mutate } = useSWR<ContactInfoData>('/api/contact', jsonFetcher, {
    revalidateOnFocus: false,
  });

  // Seed the form once from the saved values (the API always returns something:
  // saved data, or the built-in defaults before the first save).
  const [form, setForm] = useState<ContactInfoData>(DEFAULT_CONTACT);
  const [seeded, setSeeded] = useState(false);
  if (data && !seeded) {
    setSeeded(true);
    setForm(data);
  }

  const [saving, setSaving] = useState(false);
  const { notice, ok, fail, clear } = useNotice();

  const field = (key: keyof ContactInfoData) => ({
    id: `contact-${key}`,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
    maxLength: CONTACT_LIMITS[key],
    className: 'field',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clear();
    setSaving(true);
    try {
      const res = await axios.put<ContactInfoData>('/api/contact', form);
      setForm(res.data);
      await mutate(res.data, { revalidate: false });
      ok('Хадгалагдлаа. Сайтад шинэчлэгдсэн.');
    } catch (err) {
      fail(apiError(err, 'Хадгалж чадсангүй. Дахин оролдоно уу.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage
      title="Холбоо барих"
      description="Сайтын доод хэсэгт харагдана"
      width="max-w-3xl"
      loading={isLoading}
      notice={notice ?? (error ? { tone: 'error', message: 'Мэдээлэл татаж чадсангүй. Хуудсаа дахин ачаална уу.' } : null)}
      actions={
        <button type="submit" form="contact-form" disabled={saving || !!error} className="btn-primary">
          {saving ? 'Хадгалж байна…' : 'Хадгалах'}
        </button>
      }
    >
      <form id="contact-form" onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="contact-address" className="label">
            Хаяг
          </label>
          <textarea {...field('address')} rows={3} required />
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-phone" className="label">
              Утас
            </label>
            <input {...field('phone')} type="tel" required />
            <p className="hint">Хэд хэдэн дугаарыг таслалаар тусгаарлана. Дарахад эхний дугаар руу залгана.</p>
          </div>
          <div>
            <label htmlFor="contact-email" className="label">
              Цахим шуудан
            </label>
            <input {...field('email')} type="email" required />
          </div>
        </div>

        <div className="space-y-6 border-t border-slate-200 pt-8">
          <div>
            <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-slate-900">Нийгмийн сүлжээ</h2>
            <p className="mt-1 text-[15px] text-slate-600">Нэрийг хоосон орхивол сайтад харагдахгүй.</p>
          </div>
          <div>
            <label htmlFor="contact-socialName" className="label">
              Хуудасны нэр
            </label>
            <input {...field('socialName')} />
          </div>
          <div>
            <label htmlFor="contact-socialUrl" className="label">
              Холбоос
            </label>
            <input {...field('socialUrl')} type="url" placeholder="https://www.facebook.com/…" />
            <p className="hint">Заавал биш. Оруулбал нэр дээр дарахад энэ хаяг нээгдэнэ.</p>
          </div>
        </div>
      </form>
    </AdminPage>
  );
};

export default withAuth(HolbooBarih);
