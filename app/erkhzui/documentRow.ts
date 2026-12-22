import type { FileRow } from '@/components/FileList';
import { formatDate } from '@/utils/format';

type StoredDocument = {
  id: number;
  text: string;
  filename: string | null;
  category: string | null;
  number: number;
  Date: Date;
};

/** A legal document as a row of the public list. */
export function documentRow(doc: StoredDocument, showCategory = true): FileRow {
  return {
    id: doc.id,
    lead: formatDate(doc.Date),
    title: doc.text,
    meta: [`№${doc.number}`, showCategory && doc.category].filter(Boolean).join(', '),
    url: doc.filename ? `/uploads/file/${encodeURIComponent(doc.filename)}` : null,
  };
}
