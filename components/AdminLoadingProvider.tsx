'use client';

import { useEffect, useRef, useState } from 'react';
import axios from 'axios';

export default function AdminLoadingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [active, setActive] = useState(false);
  const count = useRef(0);

  const inc = () => {
    count.current += 1;
    setActive(true);
  };

  const dec = () => {
    count.current = Math.max(0, count.current - 1);
    if (count.current === 0) setActive(false);
  };

  useEffect(() => {
    // ── Axios interceptors ─────────────────────────────────
    const req = axios.interceptors.request.use((config) => {
      inc();
      return config;
    });

    const res = axios.interceptors.response.use(
      (response) => { dec(); return response; },
      (error) => { dec(); return Promise.reject(error); }
    );

    // ── Global fetch patch ─────────────────────────────────
    const origFetch = window.fetch.bind(window);
    window.fetch = async (...args) => {
      inc();
      try {
        const r = await origFetch(...args);
        dec();
        return r;
      } catch (e) {
        dec();
        throw e;
      }
    };

    return () => {
      axios.interceptors.request.eject(req);
      axios.interceptors.response.eject(res);
      window.fetch = origFetch;
    };
  }, []);

  return (
    <>
      {/* A thin bar only: dimming the page on every request made it flicker. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-[9999] h-[3px] transition-opacity duration-300 ${
          active ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className={`h-full bg-brand-500 ${active ? 'animate-loading-bar' : ''}`} />
      </div>

      {children}
    </>
  );
}
