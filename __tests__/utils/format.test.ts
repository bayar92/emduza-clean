import { describe, expect, it } from 'vitest';
import { formatDate, pageWindow, publicPath } from '@/utils/format';

describe('formatDate', () => {
  it('formats in Ulaanbaatar time whatever the machine time zone is', () => {
    // 17:30 UTC on the 19th is already 01:30 on the 20th in Ulaanbaatar.
    expect(formatDate('2026-12-19T17:30:00.000Z')).toBe('2026.12.20');
    expect(formatDate('2026-12-19T15:59:59.000Z')).toBe('2026.12.19');
  });

  it('keeps the day for values saved from a date input (UTC midnight)', () => {
    expect(formatDate('2026-01-05')).toBe('2026.01.05');
    expect(formatDate(new Date('2026-01-05'))).toBe('2026.01.05');
  });

  it('returns an empty string for an invalid date instead of throwing', () => {
    expect(formatDate('not a date')).toBe('');
  });
});

describe('publicPath', () => {
  it.each([
    ['public/uploads/a.png', '/uploads/a.png'],
    ['/public/uploads/a.png', '/uploads/a.png'],
    ['public\\uploads/a.png', '/uploads/a.png'],
    ['uploads/a.png', '/uploads/a.png'],
    ['/uploads/a.png', '/uploads/a.png'],
    ['https://example.com/a.png', 'https://example.com/a.png'],
    ['blob:http://localhost/1', 'blob:http://localhost/1'],
  ])('%s → %s', (input, expected) => {
    expect(publicPath(input)).toBe(expected);
  });

  it('keeps empty values empty', () => {
    expect(publicPath('')).toBe('');
    expect(publicPath(null)).toBe('');
    expect(publicPath(undefined)).toBe('');
  });
});

describe('pageWindow', () => {
  it('lists every page when there are few', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('collapses distant pages', () => {
    expect(pageWindow(1, 20)).toEqual([1, 2, null, 20]);
    expect(pageWindow(6, 20)).toEqual([1, null, 5, 6, 7, null, 20]);
    expect(pageWindow(20, 20)).toEqual([1, null, 19, 20]);
  });

  it('never replaces a single page by an ellipsis', () => {
    expect(pageWindow(4, 20)).toEqual([1, 2, 3, 4, 5, null, 20]);
  });
});
