import {
  CATEGORY_HURALDAAN,
  CATEGORY_HYNALT,
  CATEGORY_TEKHNIK,
  normalizeCategory,
} from '@/utils/newsCategories';

// Short names, the same ones the menu uses, each with its own step of the
// logo's blue-to-green gradient.
const BADGES: Record<string, { label: string; cls: string }> = {
  [CATEGORY_HURALDAAN]: { label: 'Хуралдааны тойм', cls: 'bg-brand-100 text-brand-800' },
  [CATEGORY_HYNALT]: { label: 'Хяналт, үнэлгээ', cls: 'bg-tide-100 text-tide-700' },
  [CATEGORY_TEKHNIK]: { label: 'Техникийн хороо', cls: 'bg-leaf-100 text-leaf-700' },
};

export default function NewsBadge({ category }: { category: string }) {
  const name = normalizeCategory(category);
  const badge = BADGES[name] ?? { label: name, cls: 'bg-slate-100 text-slate-700' };
  return <span className={`badge ${badge.cls}`}>{badge.label}</span>;
}
