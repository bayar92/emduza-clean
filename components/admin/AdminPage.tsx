import Link from 'next/link';
import { FiAlertCircle, FiArrowLeft, FiCheck } from 'react-icons/fi';
import type { NoticeState } from './useNotice';

/** Frame of every admin page: sticky title bar with actions, then content. */
export default function AdminPage({
  title,
  description,
  back,
  actions,
  notice,
  loading = false,
  width = 'max-w-6xl',
  children,
}: {
  title: string;
  description?: string;
  /** Address of the list this form belongs to. */
  back?: string;
  actions?: React.ReactNode;
  notice?: NoticeState;
  /** Show a spinner in place of the content. */
  loading?: boolean;
  width?: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <header className="sticky top-14 z-20 border-b border-slate-200 bg-white lg:top-0">
        <div
          className={`mx-auto flex min-h-[76px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3 sm:px-8 ${width}`}
        >
          <div className="flex min-w-0 items-center gap-1">
            {back && (
              <Link href={back} aria-label="Буцах" className="btn-icon -ml-2.5">
                <FiArrowLeft size={20} />
              </Link>
            )}
            <div className="min-w-0">
              <h1 className="text-[20px] font-semibold leading-tight tracking-[-0.015em] text-slate-900">
                {title}
              </h1>
              {description && <p className="mt-0.5 text-[14px] text-slate-500">{description}</p>}
            </div>
          </div>
          {actions && !loading && <div className="flex items-center gap-2">{actions}</div>}
        </div>
        {notice && (
          <div
            role={notice.tone === 'error' ? 'alert' : 'status'}
            className={
              notice.tone === 'error' ? 'bg-rose-50 text-rose-800' : 'bg-leaf-50 text-leaf-700'
            }
          >
            <p className={`mx-auto flex items-center gap-2 px-5 py-2.5 text-[15px] sm:px-8 ${width}`}>
              {notice.tone === 'error' ? (
                <FiAlertCircle size={17} aria-hidden="true" className="shrink-0" />
              ) : (
                <FiCheck size={17} aria-hidden="true" className="shrink-0" />
              )}
              {notice.message}
            </p>
          </div>
        )}
      </header>
      <div className={`mx-auto px-5 py-8 sm:px-8 ${width}`}>{loading ? <Spinner /> : children}</div>
    </>
  );
}

export function Spinner() {
  return (
    <div role="status" aria-label="Уншиж байна" className="flex justify-center py-24">
      <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-slate-200 border-t-brand-500" />
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-16 text-center text-[15px] text-slate-500">{children}</p>;
}
