import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';

/** Title of a home-page section, with an optional "see all" link. */
export default function SectionHeading({
  title,
  href,
  linkLabel = 'Бүгдийг харах',
  onDark = false,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  onDark?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <h2
        className={`text-[28px] font-semibold leading-tight tracking-[-0.02em] md:text-[38px] ${
          onDark ? 'text-white' : 'text-slate-900'
        }`}
      >
        {title}
      </h2>
      {href && (
        <Link href={href} className="link">
          {linkLabel} <FiArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
