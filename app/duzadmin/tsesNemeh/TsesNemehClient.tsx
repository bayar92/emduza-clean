'use client';

import React, { useMemo, useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import dynamic from 'next/dynamic';
import DOMPurify from 'dompurify';
import { useRouter, useSearchParams } from 'next/navigation';
import AdminPage from '@/components/admin/AdminPage';
import { useNotice } from '@/components/admin/useNotice';
import CustomPageView from '@/components/CustomPageView';
import withAuth from '@/components/withAuth';
import MenuPlacementPreview from './MenuPlacementPreview';
import { apiError } from '@/utils/apiError';
import { forget, jsonFetcher } from '@/utils/swr';
import { ALLOWED_ATTR, ALLOWED_TAGS } from '@/utils/htmlAllowlist';
import {
  MAX_MENU_DEPTH,
  MENU_LIMITS,
  ancestorInfo,
  buildPlacementOptions,
  decodePlacement,
  encodePlacement,
  isBuiltinParent,
  pageHref,
  slugify,
  type AdminMenuRow,
  type MenuKind,
} from '@/utils/menuPages';
import { FiExternalLink, FiFileText, FiFolder } from 'react-icons/fi';

const TiptapEditor = dynamic(() => import('@/components/TiptapEditor'), {
  ssr: false,
});

type PageRecord = {
  id: number;
  title: string;
  kind: MenuKind;
  slug: string | null;
  parent: string;
  parentId: number | null;
  content: string;
  sortOrder: number;
  published: boolean;
};

type FormState = {
  kind: MenuKind;
  title: string;
  slug: string;
  /** Placement <select> value: "" | "b:<builtin>" | "c:<groupId>". */
  placement: string;
  content: string;
  sortOrder: string;
  published: boolean;
};

const KIND_CARDS = [
  {
    kind: 'page' as const,
    icon: FiFileText,
    title: 'Хуудас',
    desc: 'Өөрийн агуулга, хаягтай.',
  },
  {
    kind: 'group' as const,
    icon: FiFolder,
    title: 'Дэд цэстэй цэс',
    desc: 'Дотор нь хуудас, дэд цэс нэмнэ.',
  },
];

const TsesNemehForm = () => {
  const router = useRouter();
  const params = useSearchParams();
  const idParam = params.get('id');
  const isEdit = !!idParam;

  const { data: loaded, error: loadError } = useSWR<PageRecord>(
    idParam ? `/api/menuPages/${idParam}` : null,
    jsonFetcher,
    { revalidateOnFocus: false }
  );
  const { data: allData } = useSWR<AdminMenuRow[]>('/api/menuPages?all=1', jsonFetcher, {
    revalidateOnFocus: false,
  });
  const allRows = useMemo(() => (Array.isArray(allData) ? allData : []), [allData]);

  // "Дэд цэс нэмэх" links arrive as ?parentId=<group>, "Энд нэмэх" as ?parent=<builtin>.
  const [form, setForm] = useState<FormState>(() => {
    const presetParentId = params.get('parentId');
    const presetParent = params.get('parent');
    return {
      kind: params.get('kind') === 'group' ? 'group' : 'page',
      title: '',
      slug: '',
      placement:
        presetParentId && /^\d+$/.test(presetParentId)
          ? `c:${presetParentId}`
          : presetParent && isBuiltinParent(presetParent)
            ? `b:${presetParent}`
            : '',
      content: '',
      sortOrder: '0',
      published: true,
    };
  });
  // Until the admin edits the slug by hand it follows the title.
  const [slugTouched, setSlugTouched] = useState(false);
  const [seededId, setSeededId] = useState<number | null>(null);
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [saving, setSaving] = useState(false);
  const { notice, fail, clear } = useNotice();

  // Seed the form once per loaded record (prev-id pattern, no useEffect).
  if (loaded && loaded.id !== seededId) {
    setSeededId(loaded.id);
    setSlugTouched(true);
    setForm({
      kind: loaded.kind,
      title: loaded.title,
      slug: loaded.slug ?? '',
      placement: encodePlacement(loaded.parent, loaded.parentId),
      content: loaded.content,
      sortOrder: String(loaded.sortOrder),
      published: loaded.published,
    });
  }

  const isGroup = form.kind === 'group';
  const { parent, parentId } = decodePlacement(form.placement);

  const options = useMemo(
    () => buildPlacementOptions(allRows, { kind: form.kind, excludeId: loaded?.id }),
    [allRows, form.kind, loaded?.id]
  );
  const { chain, rootBuiltin } = useMemo(
    () => ancestorInfo(allRows, parentId),
    [allRows, parentId]
  );

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onTitle = (title: string) =>
    setForm((f) => ({
      ...f,
      title,
      slug: slugTouched || f.kind === 'group' ? f.slug : slugify(title),
    }));

  const onKind = (kind: MenuKind) => {
    if (isEdit || kind === form.kind) return;
    // A group has less room below it, so the chosen placement may not fit.
    const stillValid = buildPlacementOptions(allRows, { kind }).some(
      (o) => o.value === form.placement
    );
    setForm((f) => ({
      ...f,
      kind,
      placement: stillValid ? f.placement : '',
      slug: kind === 'page' && !slugTouched ? slugify(f.title) : f.slug,
    }));
  };

  // Same allow-list the server applies on save, so the preview shows exactly
  // what will be stored and served.
  const previewHtml = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return DOMPurify.sanitize(form.content, { ALLOWED_TAGS, ALLOWED_ATTR });
  }, [form.content]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    clear();
    setSaving(true);

    const payload = {
      kind: form.kind,
      title: form.title,
      slug: isGroup ? undefined : form.slug,
      parent,
      parentId,
      content: isGroup ? '' : form.content,
      sortOrder: form.sortOrder === '' ? 0 : Number(form.sortOrder),
      published: form.published,
    };

    try {
      if (isEdit) {
        await axios.put(`/api/menuPages/${idParam}`, payload);
        void forget('/api/menuPages');
        router.push('/duzadmin/tses');
      } else {
        const res = await axios.post<{ id: number }>('/api/menuPages', payload);
        void forget('/api/menuPages');
        // An empty dropdown shows nothing on the site, so go straight on to
        // adding its first sub-menu.
        router.push(
          isGroup ? `/duzadmin/tsesNemeh?parentId=${res.data.id}` : '/duzadmin/tses'
        );
      }
    } catch (err) {
      fail(apiError(err, 'Хадгалж чадсангүй. Дахин оролдоно уу.'));
      setSaving(false);
    }
  };

  const previewTitle = form.title.trim() || 'Цэсний нэр';
  const pageTitle = isEdit
    ? isGroup ? 'Цэс засах' : 'Хуудас засах'
    : parentId !== null || parent ? 'Дэд цэс нэмэх' : 'Цэс нэмэх';

  return (
    <AdminPage
      title={pageTitle}
      back="/duzadmin/tses"
      width="max-w-[1500px]"
      loading={isEdit && !loaded && !loadError}
      notice={
        notice ??
        (loadError ? { tone: 'error', message: 'Энэ цэсийг олсонгүй эсвэл татаж чадсангүй.' } : null)
      }
      actions={
        <>
          {isEdit && !isGroup && loaded?.published && loaded.slug && (
            <a href={pageHref(loaded.slug)} target="_blank" className="btn-ghost max-sm:hidden">
              <FiExternalLink size={16} aria-hidden="true" />
              Сайт дээр үзэх
            </a>
          )}
          <button type="submit" form="menu-form" disabled={saving || !!loadError} className="btn-primary">
            {saving ? 'Хадгалж байна…' : 'Хадгалах'}
          </button>
        </>
      }
    >
      {/* Below xl the two panels become tabs. */}
      <div role="group" aria-label="Харагдац" className="tabs mb-6 xl:hidden">
        {(
          [
            ['edit', 'Засах'],
            ['preview', 'Урьдчилан харах'],
          ] as const
        ).map(([key, label]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className="tab">
            {label}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-12 xl:grid-cols-2">
        {/* ── Edit ─────────────────────────────────────────── */}
        <form
          id="menu-form"
          onSubmit={handleSave}
          // A required field in the hidden tab could not be focused, and the
          // browser would then refuse to save without saying why.
          onInvalidCapture={() => setTab('edit')}
          className={`${tab === 'edit' ? '' : 'max-xl:hidden'} min-w-0 space-y-6`}
        >
          <fieldset>
            <legend className="label">Төрөл</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {KIND_CARDS.map(({ kind, icon: Icon, title, desc }) => {
                const selected = form.kind === kind;
                return (
                  <label
                    key={kind}
                    className={`flex items-start gap-3 rounded-lg border px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-500 ${
                      selected ? 'border-brand-500 bg-brand-50' : 'border-slate-300'
                    } ${isEdit && !selected ? 'opacity-45' : 'cursor-pointer hover:border-brand-500'}`}
                  >
                    <input
                      type="radio"
                      name="kind"
                      checked={selected}
                      disabled={isEdit && !selected}
                      onChange={() => onKind(kind)}
                      className="sr-only"
                    />
                    <Icon
                      size={18}
                      aria-hidden="true"
                      className={`mt-0.5 shrink-0 ${selected ? 'text-brand-600' : 'text-slate-400'}`}
                    />
                    <span>
                      <span className="block text-[15px] font-medium text-slate-900">{title}</span>
                      <span className="block text-[14px] leading-snug text-slate-600">{desc}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {isEdit && <p className="hint">Үүссэн цэсийн төрлийг өөрчлөх боломжгүй.</p>}
          </fieldset>

          <div>
            <label htmlFor="title" className="label">
              Цэсний нэр
            </label>
            <input
              id="title"
              value={form.title}
              onChange={(e) => onTitle(e.target.value)}
              required
              maxLength={MENU_LIMITS.title}
              className="field"
            />
            {!isGroup && <p className="hint">Хуудасны гарчиг мөн энэ байна.</p>}
          </div>

          <div>
            <label htmlFor="placement" className="label">
              Байршил
            </label>
            <select
              id="placement"
              value={form.placement}
              onChange={(e) => update('placement', e.target.value)}
              className="field"
            >
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
              {!options.some((o) => o.value === form.placement) && (
                <option value={form.placement}>Сонгосон байршил</option>
              )}
            </select>
            <p className="hint">
              Бэлэн цэсний дотор ч нэмж болно, жишээ нь «Бидний тухай › Ажлын алба». Хамгийн ихдээ{' '}
              {MAX_MENU_DEPTH} түвшин.
            </p>
          </div>

          {!isGroup && (
            <div>
              <label htmlFor="slug" className="label">
                Хуудасны хаяг
              </label>
              <div className="flex">
                <span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-[15px] text-slate-500">
                  /khuudas/
                </span>
                <input
                  id="slug"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    update('slug', e.target.value.toLowerCase());
                  }}
                  required
                  maxLength={MENU_LIMITS.slug}
                  className="field rounded-l-none"
                />
              </div>
              <p className="hint">Нэрээс автоматаар үүснэ. Латин жижиг үсэг, тоо, зураас ашиглана.</p>
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-[160px_1fr]">
            <div>
              <label htmlFor="sortOrder" className="label">
                Дараалал
              </label>
              <input
                id="sortOrder"
                type="number"
                value={form.sortOrder}
                onChange={(e) => update('sortOrder', e.target.value)}
                min={-MENU_LIMITS.sortOrder}
                max={MENU_LIMITS.sortOrder}
                className="field"
              />
              <p className="hint">Бага тоо түрүүлнэ.</p>
            </div>
            <label className="flex cursor-pointer items-start gap-3 sm:pt-8">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => update('published', e.target.checked)}
                className="mt-1 h-4 w-4 accent-brand-600"
              />
              <span>
                <span className="block text-[15px] font-medium text-slate-900">Сайтад нийтлэх</span>
                <span className="block text-[14px] leading-snug text-slate-600">
                  {isGroup
                    ? 'Болиулбал дотор нь байгаа бүх цэс нуугдана.'
                    : 'Болиулбал ноорог хэвээр үлдэнэ.'}
                </span>
              </span>
            </label>
          </div>

          {isGroup ? (
            <p className="rounded-lg bg-slate-50 px-4 py-3 text-[15px] leading-relaxed text-slate-600">
              Хадгалсны дараа дотор нь эхний дэд цэсийг нэмэх хуудас нээгдэнэ. Дотор нь нийтэлсэн
              цэс байхгүй бол сайтад харагдахгүй.
            </p>
          ) : (
            <div>
              <p className="label">Агуулга</p>
              <TiptapEditor content={form.content} setContent={(html) => update('content', html)} tall />
            </div>
          )}
        </form>

        {/* ── Live preview ─────────────────────────────────── */}
        <div
          className={`${tab === 'preview' ? '' : 'max-xl:hidden'} min-w-0 space-y-8 xl:sticky xl:top-[108px]`}
        >
          <section>
            <h2 className="label">Цэсэнд ингэж харагдана</h2>
            <MenuPlacementPreview
              title={form.title}
              kind={form.kind}
              parent={parent}
              chain={chain}
              rootBuiltin={rootBuiltin}
            />
          </section>

          {!isGroup && (
            <section>
              <h2 className="label">Хуудас ингэж харагдана</h2>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-2 text-[14px] text-slate-500">
                  <span className="truncate">{pageHref(form.slug || 'huudas')}</span>
                  {!form.published && <span className="badge bg-amber-50 text-amber-800">Ноорог</span>}
                </div>
                <div className="max-h-[calc(100vh-24rem)] min-h-[320px] overflow-y-auto">
                  <CustomPageView title={previewTitle} html={previewHtml} preview />
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </AdminPage>
  );
};

// Remount the form whenever the query changes. After creating a menu we land on
// ?parentId=<id> to add its first sub-menu; without a fresh mount React would
// keep the previous entry's state and ignore the preset placement.
const TsesNemeh = () => {
  const params = useSearchParams();
  return <TsesNemehForm key={params.toString()} />;
};

export default withAuth(TsesNemeh);
