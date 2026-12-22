import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { pageWindow } from '@/utils/format';

/** Previous / numbers / next. Renders nothing when there is only one page. */
export default function Pager({
  page,
  total,
  onChange,
}: {
  page: number;
  total: number;
  onChange: (page: number) => void;
}) {
  if (total <= 1) return null;
  return (
    <nav aria-label="Хуудаслалт" className="flex items-center justify-center gap-1">
      <button
        type="button"
        className="btn-icon"
        aria-label="Өмнөх хуудас"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <FiChevronLeft size={18} />
      </button>
      {pageWindow(page, total).map((n, i) =>
        n === null ? (
          <span key={`gap-${i}`} className="w-6 text-center text-slate-400">
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-label={`${n}-р хуудас`}
            aria-current={n === page ? 'page' : undefined}
            className={`h-[38px] min-w-[38px] rounded-full px-2 text-[15px] font-medium tabular-nums transition-colors ${
              n === page
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {n}
          </button>
        )
      )}
      <button
        type="button"
        className="btn-icon"
        aria-label="Дараах хуудас"
        disabled={page >= total}
        onClick={() => onChange(page + 1)}
      >
        <FiChevronRight size={18} />
      </button>
    </nav>
  );
}
