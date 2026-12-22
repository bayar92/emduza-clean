'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

/** Tabs of a page header. On a phone the row scrolls to show the active one. */
export default function PageTabs({ tabs, current }: { tabs: { label: string; href: string }[]; current?: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const row = ref.current;
    const active = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!row || !active) return;
    row.scrollLeft = active.offsetLeft - row.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  }, [current]);

  return (
    <nav ref={ref} aria-label="Дэд хуудсууд" className="tabs tabs-deep -mx-1">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} className="tab" aria-current={t.href === current ? 'page' : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
