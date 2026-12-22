'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[80dvh] items-center">
      <div className="wrap py-20">
        <h1 className="text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] text-slate-900 md:text-[46px]">
          Хуудсыг нээж чадсангүй
        </h1>
        <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-slate-600">
          Сервертэй холбогдоход алдаа гарлаа. Дахин оролдоно уу, эсвэл хэдэн
          минутын дараа эргэж ороорой.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            Дахин оролдох
          </button>
          {/* A full page load, so a broken client state is not carried along. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="btn-secondary">
            Нүүр хуудас
          </a>
        </div>
      </div>
    </div>
  );
}
