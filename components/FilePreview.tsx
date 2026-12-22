'use client';

import { useEffect } from 'react';
import { FiDownload, FiExternalLink, FiX } from 'react-icons/fi';

/** Full-height dialog showing a PDF; Word / Excel files get a download prompt. */
export default function FilePreview({
  url,
  title,
  onClose,
}: {
  url: string;
  title: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-3 md:p-6"
      onClick={onClose}
    >
      <div
        className="pop-in flex h-full max-h-[920px] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-slate-200 py-2.5 pl-5 pr-2.5">
          <p className="min-w-0 flex-1 truncate text-[15px] font-medium text-slate-900">{title}</p>
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn-icon" aria-label="Шинэ цонхонд нээх">
            <FiExternalLink size={17} />
          </a>
          <a href={url} download className="btn-icon" aria-label="Татах">
            <FiDownload size={17} />
          </a>
          <button type="button" autoFocus onClick={onClose} className="btn-icon" aria-label="Хаах">
            <FiX size={19} />
          </button>
        </div>
        {url.toLowerCase().endsWith('.pdf') ? (
          <iframe src={url} title={title} className="w-full flex-1" />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
            <p className="text-[17px] font-medium text-slate-900">
              Word, Excel файлыг хөтөч дээр шууд харах боломжгүй
            </p>
            <p className="text-[15px] text-slate-500">Татаж аваад компьютер дээрээ нээнэ үү.</p>
            <a href={url} download className="btn-primary mt-4">
              <FiDownload size={16} aria-hidden="true" /> Татах
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
