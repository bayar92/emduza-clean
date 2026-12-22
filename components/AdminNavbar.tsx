'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import {
  FiBarChart2,
  FiBriefcase,
  FiExternalLink,
  FiFileText,
  FiGrid,
  FiHome,
  FiInfo,
  FiLogOut,
  FiMenu,
  FiMessageSquare,
  FiPhone,
  FiTrendingUp,
  FiUser,
  FiUsers,
  FiVideo,
  FiX,
} from 'react-icons/fi';
import LogoLight from './LogoLight';
import { useDialog } from './useDialog';

type NavItem = {
  href: string;
  icon: React.ElementType;
  label: string;
  /** Address of the form belonging to this list, when it is named differently. */
  form?: string;
};

// Grouped the way the public site is, so admins find a page where visitors do.
const NAV: { title?: string; items: NavItem[] }[] = [
  { items: [{ href: '/duzadmin', icon: FiHome, label: 'Эхлэл' }] },
  {
    title: 'Агуулга',
    items: [
      { href: '/duzadmin/medee', icon: FiFileText, label: 'Мэдээ', form: '/duzadmin/medeeNemeh' },
      { href: '/duzadmin/VideoMedee', icon: FiVideo, label: 'Видео мэдээ' },
      { href: '/duzadmin/shiidwer', icon: FiBriefcase, label: 'Эрх зүй' },
      { href: '/duzadmin/taillan/sankhuu', icon: FiBarChart2, label: 'Санхүүгийн тайлан' },
      { href: '/duzadmin/taillan/uil-ajillagaa', icon: FiTrendingUp, label: 'Үйл ажиллагааны тайлан' },
    ],
  },
  {
    title: 'Бидний тухай',
    items: [
      { href: '/duzadmin/emduzTaniltsuulga', icon: FiInfo, label: 'ЭМДҮЗ танилцуулга' },
      { href: '/duzadmin/mendchilgee', icon: FiUser, label: 'Даргын мэндчилгээ' },
      { href: '/duzadmin/emduzGishuud', icon: FiUsers, label: 'Гишүүд', form: '/duzadmin/gishuud' },
      { href: '/duzadmin/aaTaniltsuulga', icon: FiGrid, label: 'Ажлын алба' },
    ],
  },
  {
    title: 'Сайт',
    items: [
      { href: '/duzadmin/tses', icon: FiMenu, label: 'Цэс удирдлага', form: '/duzadmin/tsesNemeh' },
      { href: '/duzadmin/holbooBarih', icon: FiPhone, label: 'Холбоо барих' },
      { href: '/duzadmin/sanalHuselt', icon: FiMessageSquare, label: 'Санал хүсэлт' },
    ],
  },
];

export default function AdminNavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { confirm, dialog } = useDialog();

  // Below lg the menu is a drawer opened from the top bar.
  const [open, setOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleLogout = async () => {
    if (!(await confirm('Системээс гарах уу?'))) return;
    try {
      await axios.post('/api/auth/logout');
      router.push('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const row =
    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-medium transition-colors';
  const idle = 'text-white/80 hover:bg-white/10 hover:text-white';

  return (
    <>
      {dialog}

      <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-brand-900 pl-5 pr-3 lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Цэс нээх"
          aria-expanded={open}
          className="btn-icon text-white hover:bg-white/10 hover:text-white"
        >
          <FiMenu size={22} />
        </button>
      </div>

      {open && (
        <div aria-hidden="true" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex-col bg-brand-900 text-white lg:z-30 lg:flex ${
          open ? 'flex' : 'hidden'
        }`}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between pl-6 pr-3">
          <Logo />
          <button type="button" onClick={() => setOpen(false)} aria-label="Цэс хаах" className="btn-icon text-white hover:bg-white/10 hover:text-white lg:hidden">
            <FiX size={20} />
          </button>
        </div>

        <nav aria-label="Удирдлагын цэс" className="flex-1 space-y-5 overflow-y-auto px-3 pb-6">
          {NAV.map((section, i) => (
            <div key={i}>
              {section.title && <p className="px-3 pb-1.5 text-[13.5px] text-white/60">{section.title}</p>}
              <ul className="space-y-0.5">
                {section.items.map(({ href, icon: Icon, label, form }) => {
                  const active = pathname === href || (!!form && pathname === form);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? 'page' : undefined}
                        className={`${row} ${active ? 'bg-white text-brand-800' : idle}`}
                      >
                        <Icon size={17} aria-hidden="true" className={active ? 'text-brand-600' : 'text-white/60'} />
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 space-y-0.5 border-t border-white/15 p-3">
          <a href="/" target="_blank" className={`${row} ${idle}`}>
            <FiExternalLink size={17} aria-hidden="true" className="text-white/60" />
            Сайтыг үзэх
          </a>
          <button type="button" onClick={handleLogout} className={`${row} ${idle}`}>
            <FiLogOut size={17} aria-hidden="true" className="text-white/60" />
            Гарах
          </button>
        </div>
      </aside>
    </>
  );
}

const Logo = () => (
  <Link href="/duzadmin" className="rounded-sm" aria-label="Удирдлагын эхлэл">
    <LogoLight />
  </Link>
);
