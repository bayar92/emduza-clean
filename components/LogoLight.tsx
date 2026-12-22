import KnotMark from './KnotMark';

/** The logo for dark surfaces, where the PNG's slate wordmark cannot be read. */
export default function LogoLight({ full = false }: { full?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <KnotMark tone="current" className={`shrink-0 text-white ${full ? 'w-14' : 'w-9'}`} />
      <span>
        <span className={`block font-bold leading-none tracking-[0.01em] text-white ${full ? 'text-[28px]' : 'text-[20px]'}`}>
          ЭМДҮЗ
        </span>
        {full && (
          <span className="mt-1.5 block max-w-[24ch] text-[13px] leading-snug text-white/75">
            Эрүүл мэндийн даатгалын үндэсний зөвлөл
          </span>
        )}
      </span>
    </span>
  );
}
