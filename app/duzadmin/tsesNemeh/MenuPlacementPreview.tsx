import { FiChevronDown } from 'react-icons/fi';
import { BUILTIN_MENUS, resolveBuiltinParent, type MenuKind } from '@/utils/menuPages';

/**
 * Miniature of the site's menu showing where the entry will appear: as its own
 * item in the bar, or inside the dropdown that leads to it, indented under its
 * parents the same way components/TopNavView.tsx lists them.
 */
export default function MenuPlacementPreview({
  title,
  kind,
  parent,
  chain,
  rootBuiltin,
}: {
  title: string;
  kind: MenuKind;
  /** Built-in dropdown or built-in link the entry sits directly in ('' otherwise). */
  parent: string;
  /** Groups leading to the entry, root first (empty when not inside a group). */
  chain: { id: number; title: string }[];
  /** Built-in dropdown/link at the root of `chain` ('' when the root is a custom top-level group). */
  rootBuiltin: string;
}) {
  const label = title.trim() || (kind === 'group' ? 'Шинэ цэс' : 'Шинэ хуудас');
  const isGroup = kind === 'group';

  const rootKey = chain.length ? rootBuiltin : parent;
  // A key is either a built-in dropdown ("about") or a link inside one ("about.alba").
  const builtin = rootKey ? resolveBuiltinParent(rootKey) : null;
  // The new entry is an item of the bar only when it has no parent at all.
  const inBar = !rootKey && chain.length === 0;
  const customRoot = !rootKey && chain.length > 0 ? chain[0].title : null;
  // What leads to the new entry inside the open dropdown, outermost first.
  // Built-in links are pages of their own; the groups admins make only hold others.
  const parents = [
    ...(builtin?.itemLabel ? [{ name: builtin.itemLabel, isPage: true }] : []),
    ...(rootKey ? chain : chain.slice(1)).map((c) => ({ name: c.title, isPage: false })),
  ];

  const item = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13.5px] font-medium';
  const idle = 'text-slate-500';
  const open = 'text-brand-600';
  const added = 'bg-brand-600 text-white';

  const entry = (
    <>
      <p className={`truncate rounded-lg px-3 py-2 text-[14px] font-medium ${added}`}>{label}</p>
      {isGroup && <p className="px-3 pt-1.5 text-[13px] text-slate-500">Дэд цэсүүд энд гарна</p>}
    </>
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center">
        <span className={`${item} ${idle}`}>Нүүр</span>
        {BUILTIN_MENUS.map((m) => (
          <span key={m.id} className={`${item} ${m.id === builtin?.menuId ? open : idle}`}>
            {m.label}
            <FiChevronDown size={13} aria-hidden="true" />
          </span>
        ))}
        {customRoot && (
          <span className={`${item} ${open}`}>
            {customRoot}
            <FiChevronDown size={13} aria-hidden="true" />
          </span>
        )}
        {inBar && (
          <span className={`${item} ${added}`}>
            {label}
            {isGroup && <FiChevronDown size={13} aria-hidden="true" />}
          </span>
        )}
        <span className={`${item} ml-1.5 bg-brand-600 text-white`}>Санал хүсэлт</span>
      </div>

      {inBar ? (
        isGroup && <p className="px-2.5 pt-2 text-[13px] text-slate-500">Дэд цэсүүд энэ цэсийн дотор гарна.</p>
      ) : (
        <div className="mt-2 w-full max-w-[300px] rounded-2xl border border-slate-200 p-2 shadow-[var(--shadow-pop)]">
          <p className="px-3 py-1.5 text-[13px] text-slate-400">Бусад цэсүүд…</p>
          <Nested parents={parents}>{entry}</Nested>
        </div>
      )}
    </div>
  );
}

function Nested({
  parents,
  children,
}: {
  parents: { name: string; isPage: boolean }[];
  children: React.ReactNode;
}) {
  if (parents.length === 0) return children;
  const [{ name, isPage }, ...rest] = parents;
  return (
    <>
      <p
        className={
          isPage
            ? 'px-3 py-2 text-[14px] font-medium text-slate-900'
            : 'px-3 pb-1 pt-2 text-[13px] text-slate-500'
        }
      >
        {name}
      </p>
      <div className="ml-3 border-l border-slate-200 pl-1">
        <Nested parents={rest}>{children}</Nested>
      </div>
    </>
  );
}
