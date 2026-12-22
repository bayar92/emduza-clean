import { sanitizeHtml } from '@/utils/sanitize';

export default function RichText({
  html,
  className = '',
  emptyText,
}: {
  html: string | null | undefined;
  className?: string;
  emptyText?: string;
}) {
  const clean = sanitizeHtml(html);
  if (!clean) {
    return emptyText ? <p className="text-[16px] text-slate-500">{emptyText}</p> : null;
  }
  return <div className={`rich-content ${className}`} dangerouslySetInnerHTML={{ __html: clean }} />;
}
