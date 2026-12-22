// Presentational (no 'use client', no data fetching): rendered by the public
// /khuudas/[slug] Server Component AND by the admin live preview, so the
// preview is pixel-identical to what visitors will see.
import PageHeader from './PageHeader';

type Props = {
  title: string;
  /** Already-sanitized HTML. */
  html: string;
  /** Inside the admin preview: no real navigation. */
  preview?: boolean;
};

export default function CustomPageView({ title, html, preview = false }: Props) {
  return (
    <>
      <PageHeader title={title} preview={preview} />
      <div className="wrap min-h-[40vh] py-10 md:py-16">
        {html ? (
          <div className="rich-content max-w-[760px]" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <p className="text-[16px] text-slate-500">Агуулга одоогоор хоосон байна.</p>
        )}
      </div>
    </>
  );
}
