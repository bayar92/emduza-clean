'use client';

import { useCallback, useEffect, useState } from 'react';

export type NoticeState = { tone: 'success' | 'error'; message: string } | null;

/** Result of the last action, shown in the page header by AdminPage. */
export function useNotice() {
  const [notice, setNotice] = useState<NoticeState>(null);

  // Good news goes away by itself; errors stay until the next attempt.
  useEffect(() => {
    if (notice?.tone !== 'success') return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  const ok = useCallback((message: string) => setNotice({ tone: 'success', message }), []);
  const fail = useCallback((message: string) => setNotice({ tone: 'error', message }), []);
  const clear = useCallback(() => setNotice(null), []);
  return { notice, ok, fail, clear };
}
