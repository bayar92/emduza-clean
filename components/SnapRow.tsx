'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

/**
 * Sideways-scrolling row built on native scroll snapping: swipe on a phone,
 * arrows (or the keyboard) on a desktop. The arrows disappear when everything
 * already fits.
 */
export default function SnapRow({
  label,
  children,
  className = '',
}: {
  /** What the row contains, for screen readers. */
  label: string;
  /** <li> elements; give each one a width. */
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update]);

  const move = (direction: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: direction * el.clientWidth * 0.85,
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  const fits = edges.start && edges.end;

  return (
    <div>
      <ul
        ref={ref}
        onScroll={update}
        tabIndex={0}
        aria-label={label}
        className={`no-scrollbar flex snap-x snap-mandatory overflow-x-auto ${className}`}
      >
        {children}
      </ul>
      {!fits && (
        <div className="mt-5 flex justify-end gap-1">
          <button type="button" className="btn-icon" aria-label="Өмнөх" disabled={edges.start} onClick={() => move(-1)}>
            <FiChevronLeft size={20} />
          </button>
          <button type="button" className="btn-icon" aria-label="Дараах" disabled={edges.end} onClick={() => move(1)}>
            <FiChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
