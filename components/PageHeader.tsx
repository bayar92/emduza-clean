// Presentational (no data fetching) so Server Components,
// client pages and the admin live preview can all render it.
import Link from 'next/link';
import KnotMark from './KnotMark';
import PageTabs from './PageTabs';

export type Crumb = { label: string; href?: string };
export type Tab = { label: string; href: string };

/**
 * Top of every inner page: where you are, the title, one line of explanation
 * and, for sections with several pages, tabs to move between them.
 */
export default function PageHeader({
  title,
  description,
  crumbs = [],
  tabs,
  current,
  preview = false,
}: {
  title: string;
  description?: string;
  /** Pages between the home page and this one. */
  crumbs?: Crumb[];
  tabs?: Tab[];
  /** href of the active tab. */
  current?: string;
  /** Inside the admin preview: nothing is clickable. */
  preview?: boolean;
}) {
  const trail: Crumb[] = [{ label: 'Нүүр', href: '/' }, ...crumbs];
  return (
    <div className="surface-deep relative overflow-hidden">
      <KnotMark
        tone="current"
        className="pointer-events-none absolute -right-20 -top-24 w-[320px] opacity-[0.07] md:opacity-10 [mask-image:linear-gradient(#000_45%,transparent_72%)] md:-top-32 md:right-[max(-60px,calc(50%-620px))] md:w-[520px] xl:opacity-25"
      />
      <div className="wrap relative">
        <div className={`pt-8 md:pt-12 ${tabs ? 'pb-8 md:pb-12' : 'pb-12 md:pb-16'}`}>
          <nav aria-label="Байршил">
            <ol className="flex flex-wrap items-center gap-x-2 text-[14px] text-white">
              {trail.map((c) => (
                <li key={c.label} className="flex items-center gap-x-2">
                  {c.href && !preview ? (
                    <Link href={c.href} className="hover:text-white hover:underline underline-offset-4">
                      {c.label}
                    </Link>
                  ) : (
                    <span>{c.label}</span>
                  )}
                  <span aria-hidden="true" className="text-white/50">/</span>
                </li>
              ))}
              <li aria-current="page" className="max-w-[40ch] truncate text-white">
                {title}
              </li>
            </ol>
          </nav>
          <h1 className="mt-4 max-w-[24ch] text-[32px] font-semibold leading-[1.12] tracking-[-0.025em] break-words md:text-[50px]">
            {title}
          </h1>
          {description && (
            <p className="mt-3 max-w-[60ch] text-[16px] leading-relaxed text-white/90 md:text-[18px]">
              {description}
            </p>
          )}
        </div>
        {tabs && <PageTabs tabs={tabs} current={current} />}
      </div>
    </div>
  );
}
