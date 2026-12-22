'use client';

import { useId } from 'react';
import Image from 'next/image';
import { FiImage, FiPaperclip, FiX } from 'react-icons/fi';

/** File input that shows the chosen file's name. */
export function FilePicker({
  label,
  hint,
  accept,
  file,
  onChange,
}: {
  label: string;
  hint?: string;
  accept: string;
  file: File | null;
  onChange: (file: File | null) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <div className="field relative flex min-w-0 flex-1 items-center gap-2.5 has-focus-visible:border-brand-500 has-focus-visible:shadow-[0_0_0_3px_var(--color-brand-100)]">
          <FiPaperclip size={16} aria-hidden="true" className="shrink-0 text-slate-400" />
          <span className={`truncate ${file ? '' : 'text-slate-500'}`}>{file ? file.name : 'Файл сонгох'}</span>
          <input
            id={id}
            // A new key empties the input, so the same file can be chosen again.
            key={file ? 'chosen' : 'empty'}
            type="file"
            accept={accept}
            onChange={(e) => onChange(e.target.files?.[0] ?? null)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </div>
        {file && (
          <button type="button" onClick={() => onChange(null)} aria-label="Файлыг болих" className="btn-icon">
            <FiX size={18} />
          </button>
        )}
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

/** Picture with a visible "choose" button (works by touch, unlike a hover overlay). */
export function ImagePicker({
  label,
  hint,
  preview,
  aspect,
  onChange,
}: {
  label: string;
  hint?: string;
  /** Address of the picture shown now: a stored path or a blob: URL. */
  preview: string | null;
  /** Tailwind aspect class, matching how the site shows this picture. */
  aspect: string;
  onChange: (file: File) => void;
}) {
  const id = useId();
  return (
    <div>
      <p className="label">{label}</p>
      <div className={`relative overflow-hidden rounded-2xl bg-slate-100 ${aspect}`}>
        {preview ? (
          <Image src={preview} alt="" fill sizes="360px" unoptimized loading="eager" className="object-cover" />
        ) : (
          <FiImage
            size={32}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-300"
          />
        )}
      </div>
      <label
        htmlFor={id}
        className="btn-secondary btn-sm relative mt-3 cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-500"
      >
        {preview ? 'Зураг солих' : 'Зураг сонгох'}
        <input
          id={id}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onChange(file);
          }}
          className="sr-only"
        />
      </label>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
