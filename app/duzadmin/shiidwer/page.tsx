'use client';

import { useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import AdminPage, { Empty } from '@/components/admin/AdminPage';
import { FilePicker } from '@/components/admin/pickers';
import { useNotice } from '@/components/admin/useNotice';
import Pager from '@/components/Pager';
import { useDialog } from '@/components/useDialog';
import withAuth from '@/components/withAuth';
import { apiError } from '@/utils/apiError';
import { formatDate } from '@/utils/format';
import { jsonFetcher } from '@/utils/swr';

type CommitteeItem = {
  id: number;
  text: string;
  filename: string | null;
  category: string;
  number: number;
  Date: string;
};

type CommitteeListResponse = {
  stcommittee: CommitteeItem[];
  currentCommittee: number;
};

// Stored as text and compared by the public pages: do not reword.
const CATEGORIES = [
  'УИХ, Байнгын хорооны шийдвэр',
  'Засгийн газрын тогтоол',
  'ЭМДҮЗ-ийн тогтоол',
];
const EMPTY_FORM = { text: '', category: CATEGORIES[0], number: '', date: '' };
const PER_PAGE = 10;
const SORTS = {
  newest: { label: 'Сүүлд нэмсэн нь эхэнд', query: 'sortBy=createdAt&sortOrder=desc' },
  title: { label: 'Гарчгаар, А-Я', query: 'sortBy=text&sortOrder=asc' },
  category: { label: 'Ангиллаар', query: 'sortBy=category&sortOrder=asc' },
};

const ShiidwerPage = () => {
  const { confirm, dialog } = useDialog();
  const { notice, ok, fail, clear } = useNotice();
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<keyof typeof SORTS>('newest');
  const { data, isLoading, error, mutate } = useSWR<CommitteeListResponse>(
    `/api/standingCommittee?page=${page}&limit=${PER_PAGE}&${SORTS[sort].query}`,
    jsonFetcher,
    { keepPreviousData: true }
  );
  const docs = data?.stcommittee ?? [];
  const total = data?.currentCommittee ?? 0;

  /** null: form closed; 'new': adding; number: id of the document being edited. */
  const [editing, setEditing] = useState<'new' | number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const set =
    (key: keyof typeof EMPTY_FORM) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const openForm = (doc?: CommitteeItem) => {
    clear();
    setFile(null);
    setEditing(doc ? doc.id : 'new');
    setForm(
      doc
        ? {
            text: doc.text,
            category: doc.category,
            number: String(doc.number),
            date: doc.Date.split('T')[0],
          }
        : EMPTY_FORM
    );
    window.scrollTo({ top: 0 });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clear();
    setSaving(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value));
      if (file) body.append('file', file);
      if (typeof editing === 'number') await axios.put(`/api/standingCommittee?id=${editing}`, body);
      else await axios.post('/api/standingCommittee', body);
      setEditing(null);
      await mutate();
      ok('Баримт бичиг хадгалагдлаа.');
    } catch (err) {
      fail(apiError(err, 'Хадгалж чадсангүй. Талбаруудаа шалгаад дахин оролдоно уу.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (doc: CommitteeItem) => {
    if (!(await confirm(`«${doc.text}» баримт бичгийг устгах уу?`))) return;
    try {
      await axios.delete(`/api/standingCommittee?id=${doc.id}`);
      if (editing === doc.id) setEditing(null);
      if (docs.length === 1 && page > 1) setPage(page - 1);
      else await mutate();
      ok('Баримт бичиг устлаа.');
    } catch (err) {
      fail(apiError(err, 'Устгаж чадсангүй.'));
    }
  };

  const current = docs.find((d) => d.id === editing);

  return (
    <AdminPage
      title="Эрх зүй"
      description={`Нийт ${total} баримт бичиг`}
      loading={isLoading && !data}
      notice={notice ?? (error ? { tone: 'error', message: 'Жагсаалтыг татаж чадсангүй.' } : null)}
      actions={
        editing === null && (
          <button type="button" onClick={() => openForm()} className="btn-primary">
            <FiPlus size={17} aria-hidden="true" />
            Баримт нэмэх
          </button>
        )
      }
    >
      {dialog}
      {editing !== null && (
        <form onSubmit={handleSubmit} className="card mb-10 space-y-5 p-6">
          <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-slate-900">
            {editing === 'new' ? 'Шинэ баримт бичиг' : 'Баримт бичиг засах'}
          </h2>
          <div>
            <label htmlFor="doc-text" className="label">
              Гарчиг
            </label>
            <textarea id="doc-text" rows={2} value={form.text} onChange={set('text')} required autoFocus className="field" />
          </div>
          <div className="grid gap-5 md:grid-cols-[2fr_1fr_1fr]">
            <div>
              <label htmlFor="doc-category" className="label">
                Ангилал
              </label>
              <select id="doc-category" value={form.category} onChange={set('category')} className="field">
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
                {!CATEGORIES.includes(form.category) && <option>{form.category}</option>}
              </select>
            </div>
            <div>
              <label htmlFor="doc-number" className="label">
                Дугаар
              </label>
              <input
                id="doc-number"
                inputMode="numeric"
                pattern="\d+"
                title="Зөвхөн тоо оруулна"
                value={form.number}
                onChange={set('number')}
                required
                className="field"
              />
            </div>
            <div>
              <label htmlFor="doc-date" className="label">
                Огноо
              </label>
              <input id="doc-date" type="date" value={form.date} onChange={set('date')} required className="field" />
            </div>
          </div>
          <FilePicker
            label="Файл"
            hint={
              current?.filename
                ? `Одоогийн файл: ${current.filename}. Шинээр сонговол солигдоно.`
                : 'PDF, Word эсвэл Excel, 100MB хүртэл.'
            }
            accept=".pdf,.doc,.docx,.xls,.xlsx"
            file={file}
            onChange={setFile}
          />
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Хадгалж байна…' : 'Хадгалах'}
            </button>
            <button type="button" onClick={() => setEditing(null)} disabled={saving} className="btn-ghost">
              Болих
            </button>
          </div>
        </form>
      )}

      {docs.length === 0 ? (
        <Empty>Баримт бичиг хараахан алга.</Empty>
      ) : (
        <>
          <select
            aria-label="Эрэмбэлэх"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as keyof typeof SORTS);
              setPage(1);
            }}
            className="field mb-3 sm:max-w-[260px]"
          >
            {Object.entries(SORTS).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Гарчиг</th>
                  <th className="hidden md:table-cell">Дугаар</th>
                  <th className="hidden md:table-cell">Огноо</th>
                  <th className="hidden sm:table-cell">Файл</th>
                  <th>
                    <span className="sr-only">Үйлдэл</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {docs.map((d) => (
                  <tr key={d.id}>
                    <td className="w-full">
                      <p className="line-clamp-2 text-[16px] font-medium leading-snug text-slate-900">{d.text}</p>
                      <p className="mt-0.5 text-[14px] text-slate-500">
                        {d.category}
                        <span className="tabular-nums md:hidden">
                          , №{d.number}, {formatDate(d.Date)}
                        </span>
                      </p>
                    </td>
                    <td className="hidden tabular-nums md:table-cell">{d.number}</td>
                    <td className="hidden whitespace-nowrap tabular-nums md:table-cell">{formatDate(d.Date)}</td>
                    <td className="hidden sm:table-cell">
                      {d.filename ? (
                        <a
                          href={`/uploads/file/${encodeURIComponent(d.filename)}`}
                          target="_blank"
                          className="link"
                          aria-label={`Файл нээх: ${d.text}`}
                        >
                          Нээх
                        </a>
                      ) : (
                        <span className="text-slate-500">Файлгүй</span>
                      )}
                    </td>
                    <td>
                      <div className="flex justify-end">
                        <button type="button" onClick={() => openForm(d)} aria-label={`Засах: ${d.text}`} className="btn-icon">
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(d)}
                          aria-label={`Устгах: ${d.text}`}
                          className="btn-icon hover:bg-rose-50 hover:text-rose-700"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8">
            <Pager page={page} total={Math.ceil(total / PER_PAGE)} onChange={setPage} />
          </div>
        </>
      )}
    </AdminPage>
  );
};

export default withAuth(ShiidwerPage);
