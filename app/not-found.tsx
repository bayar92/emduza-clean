import Link from 'next/link';
import KnotMark from '@/components/KnotMark';

export const metadata = {
  title: 'Хуудас олдсонгүй | ЭМДҮЗ',
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh items-center overflow-hidden">
      <KnotMark
        tone="current"
        className="pointer-events-none absolute -bottom-24 -right-24 w-[420px] text-brand-100 md:w-[640px]"
      />
      <div className="wrap relative py-20">
        <p className="text-[17px] tabular-nums text-slate-500">404</p>
        <h1 className="mt-2 text-[38px] font-semibold leading-[1.08] tracking-[-0.03em] text-slate-900 md:text-[56px]">
          Хуудас олдсонгүй
        </h1>
        <p className="mt-4 max-w-[44ch] text-[17px] leading-relaxed text-slate-600">
          Хаяг өөрчлөгдсөн эсвэл хуудас устсан байж магадгүй. Нүүр хуудаснаас
          хайж үзнэ үү.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn-primary">
            Нүүр хуудас
          </Link>
          <Link href="/medee" className="btn-secondary">
            Мэдээ үзэх
          </Link>
        </div>
      </div>
    </div>
  );
}
