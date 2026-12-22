import type { IntlShape } from 'react-intl';

import { PanelClassChoice } from '@/providers/service/panelInterview/panelInterview.schemas';

import messages from './messages';

/** The live board fetches again this often */
export const LIVE_REFRESH_MS = 5000;

/** An evening's panel interviews must finish within this */
export const LIMIT_HOURS = 3;

const MINUTE = 60 * 1000;

/** Digits of one width, so counts and timers don't jiggle as they change */
// cspell:disable-next-line
export const NUMERIC = { fontVariantNumeric: 'tabular-nums' } as const;

const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit' });
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
});

/** 18:42 */
export const showTime = (at?: string | number | null) => (at == null ? '' : timeFormat.format(new Date(at)));

/** 10 Dec, 18:42 */
export const showDateTime = (at?: string | number | null) => (at == null ? '' : dateTimeFormat.format(new Date(at)));

/** 18:42:05 */
export const showClockTime = (at: number) =>
  new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', second: '2-digit' }).format(new Date(at));

/** A duration as 7:05, or 1:02:05 past an hour */
export const showDuration = (ms: number) => {
  const total = Math.floor(Math.abs(ms) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};

/** The title on the seat chits until core sends labels (contract v0.2: groupTitle, default "G") */
const DEFAULT_GROUP_TITLE = 'G';

/** A group as its seat chits show it: core's label ("G17"), or "G" + the number while core is still on v0 */
export const groupLabel = (groupNo: number | null | undefined, label?: string | null) =>
  label || (groupNo == null ? '' : `${DEFAULT_GROUP_TITLE}${groupNo}`);

/** A rating average to one decimal, or a dash */
export const showRating = (value: number | null | undefined) => (value == null ? '—' : value.toFixed(1));

/** Muhibaan 10, or Nasiran */
export const classLabel = (intl: IntlShape, choice: PanelClassChoice | null | undefined) => {
  if (!choice) return '';
  if (choice === PanelClassChoice.N) return intl.formatMessage(messages.classNasiran);
  return intl.formatMessage(messages.classMuhibaan, { n: choice });
};

export interface Pace {
  /** When the 3-hour limit started counting */
  start: number;
  /** start + 3 hours */
  limitEnd: number;
  now: number;
  /** null when core can't project yet, or nobody is left */
  finish: number | null;
  /** Minutes the projected finish is before the limit; negative when it's past it */
  spareMinutes: number | null;
}

/** Where the evening stands against the 3-hour limit */
export function computePace(start: number, now: number, projectedFinishAt: string | null): Pace {
  const limitEnd = start + LIMIT_HOURS * 60 * MINUTE;
  const finish = projectedFinishAt ? Date.parse(projectedFinishAt) : null;
  const spareMinutes = finish == null ? null : Math.round((limitEnd - finish) / MINUTE);
  return { start, limitEnd, now, finish, spareMinutes };
}

/** Turns "18:30" into today's date at that time, in the browser's time zone */
export function todayAt(hhmm: string, now = new Date()): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!match) return null;
  const d = new Date(now);
  d.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return d.getTime();
}

/** "18:30" from a time, for a time input */
export function toHhmm(at: number) {
  const d = new Date(at);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
