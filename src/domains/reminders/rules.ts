/**
 * Reminders: small rules the page and the sign-in link share. Pure functions with no imports, so `node --test`
 * runs them without a build (see rules.test.ts).
 */

/** A Pakistani mobile as its last 10 digits (`3001234567`), or '' when it isn't one. */
export function mobileKey(value: string | null | undefined): string {
  const digits = (value ?? '').replace(/\D/g, '');
  const last = digits.slice(-10);
  const prefix = digits.slice(0, -10);
  return /^3\d{9}$/.test(last) && ['', '0', '92', '0092'].includes(prefix) ? last : '';
}

/** The numbers a sign-in link can be made for: the family's mobiles, each once, in the order given. */
export function linkPhones(phones: readonly (string | null | undefined)[]): string[] {
  return [...new Set(phones.map(mobileKey).filter(Boolean))];
}

/** `3001234567` → `0300 1234567`. */
export const showLinkPhone = (key: string): string => (key ? `0${key.slice(0, 3)} ${key.slice(3)}` : '');
