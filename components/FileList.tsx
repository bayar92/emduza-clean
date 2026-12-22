'use client';

import { useState } from 'react';
import { FiDownload, FiFile } from 'react-icons/fi';
import FilePreview from './FilePreview';
import Pager from './Pager';

export type FileRow = {
  id: number;
  /** First thing on the line under the title: a date or a year. */
  lead: string;
  title: string;
  /** The rest of that line. */
  meta?: string;
  /** Served URL of the file, or null when nothing is attached. */
  url: string | null;
};

/** Register-style list used by the legal documents and the reports. */
export default function FileList({
  rows,
  perPage = 10,
  emptyText,
}: {
  rows: FileRow[];
  perPage?: number;
  emptyText: string;
}) {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<FileRow | null>(null);

  if (rows.length === 0) {
    return <p className="py-16 text-center text-[16px] text-slate-500">{emptyText}</p>;
  }

  const total = Math.ceil(rows.length / perPage);
  const current = rows.slice((page - 1) * perPage, page * perPage);

  return (
    <>
      {open?.url && <FilePreview url={open.url} title={open.title} onClose={() => setOpen(null)} />}
      <FileRows rows={current} onOpen={setOpen} />
      {total > 1 && (
        <div className="mt-8">
          <Pager page={page} total={total} onChange={setPage} />
        </div>
      )}
    </>
  );
}

/** What kind of file it is, in the colours people know from the desktop. */
const KINDS: { ext: RegExp; label: string; cls: string }[] = [
  { ext: /\.pdf$/i, label: 'PDF', cls: 'bg-rose-100 text-rose-800' },
  { ext: /\.docx?$/i, label: 'DOC', cls: 'bg-brand-100 text-brand-800' },
  { ext: /\.xlsx?$/i, label: 'XLS', cls: 'bg-leaf-100 text-leaf-700' },
];

function FileKind({ url }: { url: string | null }) {
  const kind = url ? KINDS.find((k) => k.ext.test(url)) : undefined;
  return (
    <span
      className={`flex h-12 w-11 shrink-0 items-center justify-center rounded-lg rounded-tr-[18px] text-[12px] font-bold ${
        kind?.cls ?? 'bg-slate-100 text-slate-500'
      }`}
    >
      {kind?.label ?? <FiFile size={18} aria-hidden="true" />}
    </span>
  );
}

function FileRows({ rows, onOpen }: { rows: FileRow[]; onOpen: (row: FileRow) => void }) {
  return (
    <ul className="card divide-y divide-slate-200 overflow-hidden shadow-[var(--shadow-card)]">
      {rows.map((r) => (
        <li
          key={r.id}
          className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-brand-50/60 md:gap-5 md:px-6 md:py-5"
        >
          <FileKind url={r.url} />
          <div className="min-w-0 flex-1">
            {r.url ? (
              <button
                type="button"
                onClick={() => onOpen(r)}
                className="text-left text-[16px] font-medium leading-snug text-slate-900 underline-offset-4 hover:text-brand-700 hover:underline md:text-[17px]"
              >
                {r.title}
              </button>
            ) : (
              <p className="text-[16px] font-medium leading-snug text-slate-900 md:text-[17px]">{r.title}</p>
            )}
            <p className="mt-1 text-[14px] leading-snug text-slate-500">
              <span className="tabular-nums">{r.lead}</span>
              {r.meta && (
                <>
                  <span aria-hidden="true" className="mx-2 text-slate-300">/</span>
                  {r.meta}
                </>
              )}
            </p>
          </div>
          {r.url ? (
            <a
              href={r.url}
              download
              className="btn-icon bg-brand-50 text-brand-700 hover:bg-brand-600 hover:text-white md:w-auto md:gap-2 md:px-4"
              aria-label={`Татах: ${r.title}`}
            >
              <FiDownload size={17} aria-hidden="true" />
              <span className="hidden text-[14px] font-medium md:inline">Татах</span>
            </a>
          ) : (
            <span className="shrink-0 text-[14px] text-slate-500">Файлгүй</span>
          )}
        </li>
      ))}
    </ul>
  );
}
