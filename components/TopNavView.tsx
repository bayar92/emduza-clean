'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { FiArrowUpRight, FiChevronDown, FiMenu, FiX } from 'react-icons/fi';

import {
  buildMenuTree,
  pageHref,
  type CustomMenuPage,
  type MenuNode,
} from '@/utils/menuPages';

/** Always the last item of the bar, after anything admins add. */
const FEEDBACK_LINK = { href: '/sanal-khuselt', label: 'Санал хүсэлт' };

/* ─── Nav structure ─────────────────────────────────────── */
// Keep the group ids (and the child ids below) in sync with BUILTIN_MENUS and
// BUILTIN_ITEMS in utils/menuPages.ts — they are the placements offered when
// an admin adds an entry to the menu. A unit test enforces this.
type NavChild = {
  /** Set on built-in links that admins may hang entries from (BUILTIN_ITEMS). */
  id?: string;
  label: string;
  /** Absent on a sub-menu (group), which only holds `children`. */
  href?: string;
  desc?: string;
  external?: boolean;
  /** Entries nested under this one, listed indented below it. */
  children?: NavChild[];
};
type NavGroup = {
  id: string;
  label: string;
  /** Page listing everything in the section, shown first in the dropdown. */
  all?: NavChild;
  children: NavChild[];
};

export const navItems: NavGroup[] = [
  {
    id: 'about',
    label: 'Бидний тухай',
    children: [
      {
        id: 'about.taniltsuulga',
        label: 'ЭМДҮЗ танилцуулга',
        href: '/taniltsuulga',
      },
      {
        id: 'about.mendchilgee',
        label: 'Даргын мэндчилгээ',
        href: '/mendchilgee',
      },
      {
        id: 'about.gishuud',
        label: 'ЭМДҮЗ-ийн гишүүд',
        href: '/gishuud',
      },
      {
        id: 'about.alba',
        label: 'Ажлын алба',
        href: '/ajliin-alba-taniltsuulga',
      },
    ],
  },
  {
    id: 'news',
    label: 'Мэдээ мэдээлэл',
    all: { label: 'Бүх мэдээ', href: '/medee' },
    children: [
      {
        id: 'news.huraldaan',
        label: 'Хуралдааны тойм',
        href: '/medee/huraldaanii-toim',
      },
      {
        id: 'news.tekhnik',
        label: 'Техникийн хороо',
        href: '/medee/technikiin-khoroo',
      },
      {
        id: 'news.hynalt',
        label: 'Хяналт, үнэлгээ',
        href: '/medee/hynalt-unelgee',
      },
    ],
  },
  {
    id: 'law',
    label: 'Эрх зүй',
    all: { label: 'Бүх баримт бичиг', href: '/erkhzui' },
    children: [
      {
        id: 'law.shiidwer',
        label: 'УИХ, Байнгын хорооны шийдвэр',
        href: '/erkhzui/shiidwer',
      },
      {
        id: 'law.togtool',
        label: 'Засгийн газрын тогтоол',
        href: '/erkhzui/togtool',
      },
      {
        id: 'law.emduz-togtool',
        label: 'ЭМДҮЗ-ийн тогтоолууд',
        href: '/erkhzui/emduz-togtool',
      },
    ],
  },
  {
    id: 'report',
    label: 'Тайлан',
    children: [
      {
        id: 'report.sankhuu',
        label: 'ЭМД-ын сангийн санхүүгийн тайлан',
        href: '/taillan/sankhuu',
      },
      {
        id: 'report.uil-ajillagaa',
        label: 'ЭМДҮЗ-ийн үйл ажиллагааны тайлан',
        href: '/taillan/uil-ajillagaa',
      },
    ],
  },
  {
    id: 'dans',
    label: 'Шилэн данс',
    children: [
      {
        label: 'ЭМД сан',
        href: 'https://shilendans.gov.mn/organization/58317',
        external: true,
      },
      {
        label: 'ЭМДЕГ',
        href: 'https://shilendans.gov.mn/organization/25022',
        desc: 'ЭМД-ын ерөнхий газар',
        external: true,
      },
      {
        label: 'ЭМДҮЗ',
        href: 'https://shilendans.gov.mn/organization/4984',
        desc: 'Үндэсний зөвлөл',
        external: true,
      },
    ],
  },
];

/* ─── Helpers ────────────────────────────────────────────── */
const nodeToChild = (n: MenuNode): NavChild =>
  n.kind === 'group'
    ? { label: n.title, children: n.children.map(nodeToChild) }
    : { label: n.title, href: pageHref(n.slug ?? '') };

/** Is the current page one of these entries, or anything inside them? */
const isGroupActive = (children: NavChild[], pathname: string): boolean =>
  children.some(
    (c) =>
      (!!c.href && !c.external && pathname.startsWith(c.href)) ||
      (c.children ? isGroupActive(c.children, pathname) : false)
  );

const entriesOf = (group: NavGroup): NavChild[] =>
  group.all ? [group.all, ...group.children] : group.children;

/** Opened by hovering with a mouse; touch, pen and keyboard toggle by click. */
const isMouse = (e: { nativeEvent: Event }) =>
  (e.nativeEvent as PointerEvent).pointerType === 'mouse';

const DROPDOWN_WIDTH = 320;

/* ─── Main component ─────────────────────────────────────── */
const TopNavView = ({
  customPages = [],
}: {
  /** Admin-created menu entries (see /duzadmin/tses). */
  customPages?: CustomMenuPage[];
}) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Merge admin-created entries into the built-in structure: entries placed in
  // a built-in dropdown are appended to it, entries hung from a built-in link
  // are nested under that link; new top-level groups become dropdowns of their
  // own and top-level pages become plain links.
  const { groups, customLinks } = useMemo(() => {
    const { topLevel, byBuiltin } = buildMenuTree(customPages);
    const builtIn: NavGroup[] = navItems.map((g) => ({
      ...g,
      children: [
        ...g.children.map((c) =>
          c.id && byBuiltin[c.id]?.length
            ? { ...c, children: byBuiltin[c.id].map(nodeToChild) }
            : c
        ),
        ...(byBuiltin[g.id] ?? []).map(nodeToChild),
      ],
    }));
    const customGroups: NavGroup[] = topLevel
      .filter((n) => n.kind === 'group')
      .map((n) => ({
        id: `custom-${n.id}`,
        label: n.title,
        children: n.children.map(nodeToChild),
      }));
    return {
      groups: [...builtIn, ...customGroups],
      customLinks: topLevel
        .filter((n) => n.kind === 'page')
        .map((n) => ({ href: pageHref(n.slug ?? ''), label: n.title })),
    };
  }, [customPages]);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
    setOpenId(null);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!openId && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpenId(null);
      setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId, mobileOpen]);

  // The phone menu covers the page, so the page behind it must not scroll.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const open = (id: string, anchor: HTMLElement) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    // Entries added by admins land at the end of the bar: open the dropdown
    // towards the left when it would run off the screen.
    setAlignRight(
      anchor.getBoundingClientRect().left + DROPDOWN_WIDTH > window.innerWidth - 16
    );
    setOpenId(id);
  };
  const closeSoon = () => {
    closeTimer.current = setTimeout(() => setOpenId(null), 140);
  };

  const barLink = (active: boolean) =>
    `rounded-full px-3 py-2 text-[15px] font-medium transition-colors ${
      active ? 'text-brand-600' : 'text-slate-700 hover:text-brand-600'
    }`;

  return (
    <header
      className={`sticky top-0 z-[60] border-b bg-white transition-colors duration-200 ${
        scrolled || mobileOpen ? 'border-slate-200' : 'border-transparent'
      }`}
    >
      <div className="wrap flex min-h-[72px] items-center justify-between gap-6 py-2">
        <Link href="/" className="shrink-0 rounded-sm" aria-label="ЭМДҮЗ, нүүр хуудас">
          <Image
            src="/images/logo_2.png"
            alt="ЭМДҮЗ"
            width={138}
            height={50}
            priority
            style={{ height: 'auto' }}
          />
        </Link>

        <nav aria-label="Үндсэн цэс" className="hidden flex-wrap items-center justify-end xl:flex">
          <Link href="/" className={barLink(pathname === '/')} aria-current={pathname === '/' ? 'page' : undefined}>
            Нүүр
          </Link>

          {groups.map((group) => {
            const isOpen = openId === group.id;
            return (
              <div
                key={group.id}
                className="relative"
                onPointerEnter={(e) => isMouse(e) && open(group.id, e.currentTarget)}
                onPointerLeave={(e) => isMouse(e) && closeSoon()}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setOpenId(null);
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={(e) => {
                    if (isOpen && !isMouse(e)) setOpenId(null);
                    else open(group.id, e.currentTarget);
                  }}
                  className={`inline-flex items-center gap-1 ${barLink(isOpen || isGroupActive(entriesOf(group), pathname))}`}
                >
                  {group.label}
                  <FiChevronDown
                    size={15}
                    aria-hidden="true"
                    className={`transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isOpen && (
                  // The padding bridges the gap between button and panel, so
                  // the pointer can travel down without leaving the group.
                  <div className={`absolute top-full z-50 pt-2 ${alignRight ? 'right-0' : '-left-3'}`}>
                    <div
                      style={{ width: DROPDOWN_WIDTH }}
                      className="pop-in max-h-[75vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-[var(--shadow-pop)]"
                    >
                      <MenuList items={entriesOf(group)} pathname={pathname} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {customLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={barLink(pathname === link.href)}
              aria-current={pathname === link.href ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}

          <Link
            href={FEEDBACK_LINK.href}
            className="btn-primary btn-sm ml-3"
            aria-current={pathname === FEEDBACK_LINK.href ? 'page' : undefined}
          >
            {FEEDBACK_LINK.label}
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="btn-icon -mr-2 xl:hidden"
          aria-label={mobileOpen ? 'Цэс хаах' : 'Цэс нээх'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Үндсэн цэс"
          className="absolute inset-x-0 top-full h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain bg-white xl:hidden"
        >
          <div className="wrap pb-16 pt-2">
            <Link href="/" className="block border-b border-slate-200 py-4 text-[18px] font-medium text-slate-900">
              Нүүр
            </Link>
            {groups.map((group) => (
              <details
                key={group.id}
                open={isGroupActive(entriesOf(group), pathname) || undefined}
                className="group border-b border-slate-200"
              >
                <summary className="flex list-none items-center justify-between py-4 text-[18px] font-medium text-slate-900 [&::-webkit-details-marker]:hidden">
                  {group.label}
                  <FiChevronDown
                    size={20}
                    aria-hidden="true"
                    className="text-slate-400 transition-transform duration-150 group-open:rotate-180"
                  />
                </summary>
                <div className="-mx-3 pb-3">
                  <MenuList items={entriesOf(group)} pathname={pathname} />
                </div>
              </details>
            ))}
            {customLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block border-b border-slate-200 py-4 text-[18px] font-medium text-slate-900"
              >
                {link.label}
              </Link>
            ))}
            <Link href={FEEDBACK_LINK.href} className="btn-primary mt-6 w-full">
              {FEEDBACK_LINK.label}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};

/* ─── Entries of a dropdown (recursive, shared by desktop and phone) ─────── */
// Nested entries are listed indented under their parent instead of in a
// fly-out, so the whole branch is visible at once and works by touch and
// keyboard as well as by mouse.
const MenuList = ({ items, pathname }: { items: NavChild[]; pathname: string }) => (
  <ul>
    {items.map((child, i) => (
      <li key={i}>
        <MenuEntry child={child} pathname={pathname} />
        {child.children && child.children.length > 0 && (
          <div className="mb-1 ml-3 border-l border-slate-200 pl-1">
            <MenuList items={child.children} pathname={pathname} />
          </div>
        )}
      </li>
    ))}
  </ul>
);

const MenuEntry = ({ child, pathname }: { child: NavChild; pathname: string }) => {
  // A sub-menu that only groups other entries has no page of its own.
  if (!child.href) {
    return <p className="px-3 pb-1 pt-2.5 text-[14px] text-slate-500">{child.label}</p>;
  }

  const active = pathname === child.href;
  const cls = `block rounded-lg px-3 py-2.5 transition-colors ${
    active ? 'bg-brand-50 text-brand-700' : 'text-slate-900 hover:bg-slate-50'
  }`;
  const body = (
    <>
      <span className="flex items-start justify-between gap-3 text-[15px] font-medium leading-snug">
        {child.label}
        {child.external && (
          <FiArrowUpRight size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-slate-400" />
        )}
      </span>
      {child.desc && (
        <span className="mt-0.5 block text-[13.5px] leading-snug text-slate-500">{child.desc}</span>
      )}
    </>
  );

  return child.external ? (
    <a href={child.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <Link href={child.href} className={cls} aria-current={active ? 'page' : undefined}>
      {body}
    </Link>
  );
};

export default TopNavView;
