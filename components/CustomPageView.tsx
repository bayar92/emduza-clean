import PageHeader from './PageHeader';

type Props = {
  title: string;
  html: string;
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
