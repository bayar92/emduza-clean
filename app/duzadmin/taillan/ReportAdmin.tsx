'use client';

import { useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import AdminPage, { Empty } from '@/components/admin/AdminPage';
import { FilePicker } from '@/components/admin/pickers';
import { useNotice } from '@/components/admin/useNotice';
import { useDialog } from '@/components/useDialog';
import withAuth from '@/components/withAuth';
import { apiError } from '@/utils/apiError';
import { jsonFetcher } from '@/utils/swr';

type Report = {
  id: number;
  title: string;
  filename: string | null;
  year: number;
};

function ReportAdmin({ type, label }: { type: 'financial' | 'activity'; label: string }) {
  const { confirm, dialog } = useDialog();
  const { notice, ok, fail, clear } = useNotice();
  const { data, isLoading, error, mutate } = useSWR<Report[]>(`/api/reports?type=${type}`, jsonFetcher);
  const reports = Array.isArray(data) ? data : [];

  const currentYear = new Date().getFullYear();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [year, setYear] = useState(currentYear);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clear();
    setSaving(true);
    try {
      const form = new FormData();
      form.append('title', title);
      form.append('year', String(year));
      form.append('type', type);
      if (file) form.append('file', file);
      await axios.post('/api/reports', form);
      setTitle('');
      setFile(null);
      setAdding(false);
      await mutate();
      ok('Тайлан нэмэгдлээ.');
    } catch (err) {
      fail(apiError(err, 'Тайланг нэмж чадсангүй. Дахин оролдоно уу.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (r: Report) => {
    if (!(await confirm(`«${r.title}» тайланг устгах уу?`))) return;
    try {
      await axios.delete(`/api/reports?id=${r.id}`);
      await mutate();
      ok('Тайлан устлаа.');
    } catch (err) {
      fail(apiError(err, 'Тайланг устгаж чадсангүй.'));
    }
  };

  return (
    <AdminPage
      title={label}
      description={`Нийт ${reports.length} тайлан`}
      loading={isLoading}
      notice={notice ?? (error ? { tone: 'error', message: 'Тайлангуудыг татаж чадсангүй.' } : null)}
      actions={
        !adding && (
          <button type="button" onClick={() => setAdding(true)} className="btn-primary">
            <FiPlus size={17} aria-hidden="true" />
            Тайлан нэмэх
          </button>
        )
      }
    >
      {dialog}
      {adding && (
        <form onSubmit={handleSubmit} className="card mb-10 space-y-5 p-6">
          <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-slate-900">Шинэ тайлан</h2>
          <div className="grid gap-5 md:grid-cols-[1fr_160px]">
            <div>
              <label htmlFor="report-title" className="label">
                Гарчиг
              </label>
              <input
                id="report-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
                className="field"
              />
            </div>
            <div>
              <label htmlFor="report-year" className="label">
                Он
              </label>
              <select id="report-year" value={year} onChange={(e) => setYear(Number(e.target.value))} className="field">
                {Array.from({ length: 10 }, (_, i) => currentYear - i).map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
          <FilePicker
            label="Файл"
            hint="PDF, Word эсвэл Excel, 100MB хүртэл."
            accept=".pdf,.doc,.docx,.xls,.xlsx"
            file={file}
            onChange={setFile}
          />
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Хадгалж байна…' : 'Хадгалах'}
            </button>
            <button type="button" onClick={() => setAdding(false)} disabled={saving} className="btn-ghost">
              Болих
            </button>
          </div>
        </form>
      )}

      {reports.length === 0 ? (
        <Empty>Тайлан хараахан алга.</Empty>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Он</th>
              <th>Гарчиг</th>
              <th className="hidden sm:table-cell">Файл</th>
              <th>
                <span className="sr-only">Үйлдэл</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td className="tabular-nums text-slate-500">{r.year}</td>
                <td className="w-full text-[16px] font-medium leading-snug text-slate-900">{r.title}</td>
                <td className="hidden sm:table-cell">
                  {r.filename ? (
                    <a
                      href={`/uploads/reports/${encodeURIComponent(r.filename)}`}
                      target="_blank"
                      className="link"
                      aria-label={`Файл нээх: ${r.title}`}
                    >
                      Нээх
                    </a>
                  ) : (
                    <span className="text-slate-500">Файлгүй</span>
                  )}
                </td>
                <td>
                  <button
                    type="button"
                    onClick={() => handleDelete(r)}
                    aria-label={`Устгах: ${r.title}`}
                    className="btn-icon hover:bg-rose-50 hover:text-rose-700"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </AdminPage>
  );
}

export default withAuth(ReportAdmin);
