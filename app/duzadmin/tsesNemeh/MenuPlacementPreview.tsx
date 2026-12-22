import { FiChevronDown } from 'react-icons/fi';
import { BUILTIN_MENUS, resolveBuiltinParent, type MenuKind } from '@/utils/menuPages';

export default function MenuPlacementPreview({
  title,
  kind,
  parent,
  chain,
  rootBuiltin,
}: {
  title: string;
  kind: MenuKind;
  parent: string;
  chain: { id: number; title: string }[];
  rootBuiltin: string;
}) {
  const label = title.trim() || (kind === 'group' ? 'Шинэ цэс' : 'Шинэ хуудас');
  const isGroup = kind === 'group';

  const rootKey = chain.length ? rootBuiltin : parent;
  const builtin = rootKey ? resolveBuiltinParent(rootKey) : null;
  const inBar = !rootKey && chain.length === 0;
  const customRoot = !rootKey && chain.length > 0 ? chain[0].title : null;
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
