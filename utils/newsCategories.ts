
export const CATEGORY_HURALDAAN = 'ЭМДҮЗ-ийн хуралдаан, хуралдааны тойм';
export const CATEGORY_TEKHNIK = 'Техникийн хорооны мэдээлэл';
export const CATEGORY_HYNALT = 'Хяналт, үнэлгээний талаар';

const LEGACY_ALIASES: Record<string, string> = {
  'ЭМДҮЗ-ийн хуралдаан': CATEGORY_HURALDAAN,
  'Хяналт үнэлгээ': CATEGORY_HYNALT,
};

export const NEWS_CATEGORY_OPTIONS = [
  { value: 'Мэдээлэл', label: 'Мэдээлэл' },
  { value: 'Онцлох мэдээ', label: 'Онцлох мэдээ' },
  { value: CATEGORY_HURALDAAN, label: 'ЭМДҮЗ-ийн хуралдаан, хуралдааны тойм' },
  { value: CATEGORY_TEKHNIK, label: 'Техникийн хорооны мэдээлэл' },
  { value: CATEGORY_HYNALT, label: 'Хяналт, үнэлгээний талаар' },
] as const;

export function normalizeCategory(raw: string): string {
  return LEGACY_ALIASES[raw] ?? raw;
}

export function sameCategory(a: string, b: string): boolean {
  return normalizeCategory(a) === normalizeCategory(b);
}

export function categoryValues(category: string): string[] {
  const current = normalizeCategory(category);
  return [
    current,
    ...Object.entries(LEGACY_ALIASES)
      .filter(([, value]) => value === current)
      .map(([alias]) => alias),
  ];
}
