import { sanitizeHtml } from '@/utils/sanitize';

/**
 * Editor HTML on a public page, sanitized on the server.
 *
 * It has to be part of the server's HTML: React does not fill in
 * dangerouslySetInnerHTML while hydrating, so sanitizing in the browser left
 * these pages blank when opened directly or refreshed. Server Components only.
 */
export default function RichText({
  html,
  className = '',
  emptyText,
}: {
  html: string | null | undefined;
  className?: string;
  /** Shown when there is no content. */
  emptyText?: string;
}) {
  const clean = sanitizeHtml(html);
  if (!clean) {
    return emptyText ? <p className="text-[16px] text-slate-500">{emptyText}</p> : null;
  }
  return <div className={`rich-content ${className}`} dangerouslySetInnerHTML={{ __html: clean }} />;
}
