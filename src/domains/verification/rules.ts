/**
 * Pure rules for the verification queue: reading the birth date staff type off the document.
 * No imports, so `node --test` runs them without a build.
 */

export interface DobParts {
  day: string;
  month: string;
  year: string;
}

export type DobProblem = 'incomplete' | 'notADate' | 'future' | 'tooOld';

/** Oldest birth year the queue accepts without question (the program is for ages 6–24). */
export const OLDEST_YEAR = 1990;

/**
 * The typed day, month and year as `YYYY-MM-DD`, or what's wrong with them. Forgiving: spaces are
 * ignored and a one-digit day or month is fine. The year must have four digits, because "16" could be
 * 1916 or 2016.
 */
export function parseDob(parts: DobParts, today: Date = new Date()): { value: string } | { problem: DobProblem } {
  const day = parts.day.replace(/\s/g, '');
  const month = parts.month.replace(/\s/g, '');
  const year = parts.year.replace(/\s/g, '');
  if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || !/^\d{4}$/.test(year)) return { problem: 'incomplete' };
  const value = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return { problem: 'notADate' };
  if (value > today.toISOString().slice(0, 10)) return { problem: 'future' };
  if (Number(year) < OLDEST_YEAR) return { problem: 'tooOld' };
  return { value };
}

/** `YYYY-MM-DD` as `DD/MM/YYYY`, the way it's printed on a B-form. */
export function showDay(value: string): string {
  const [y, m, d] = value.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

/** Which of the two dates' parts differ, to highlight them side by side. */
export function differingParts(a: string, b: string): { day: boolean; month: boolean; year: boolean } {
  const [ay, am, ad] = a.split('-');
  const [by, bm, bd] = b.split('-');
  return { day: ad !== bd, month: am !== bm, year: ay !== by };
}

/** The code core puts on a 409 (e.g. `DOB_MISMATCH`), wherever the client put the body. */
export function errorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const e = error as { code?: unknown; error?: { code?: unknown }; response?: { code?: unknown } };
  const code = e.code ?? e.error?.code ?? e.response?.code;
  return typeof code === 'string' ? code : undefined;
}
