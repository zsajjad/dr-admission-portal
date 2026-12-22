import type { FormikErrors } from 'formik';
import { IntlShape } from 'react-intl';
import * as yup from 'yup';

import type { PanelQuestionKind, PanelSetupLimits } from '@/providers/service/panelInterview/panelSetup';

import messages from './messages';

/** Urdu (and Arabic) digits as ASCII, so a number typed on an Urdu keyboard still counts */
export const toAsciiDigits = (s: string) =>
  s
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

/** The next unused key, A to Z */
export const nextKey = (used: string[]) =>
  Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)).find((k) => !used.includes(k)) ?? '';

const text = (intl: IntlShape, max: number) =>
  yup
    .string()
    .trim()
    .required(intl.formatMessage(messages.required))
    .max(max, intl.formatMessage(messages.tooLong, { max }));

const whole = (intl: IntlShape, min: number, max: number) =>
  yup
    .string()
    .trim()
    .required(intl.formatMessage(messages.required))
    .test('whole', intl.formatMessage(messages.wholeNumber, { min, max }), (v) => {
      const n = Number(toAsciiDigits(v ?? ''));
      return /^\d+$/.test(toAsciiDigits(v ?? '')) && n >= min && n <= max;
    });

export function settingsSchema(intl: IntlShape, l: PanelSetupLimits) {
  return yup.object({
    title: text(intl, l.titleMax),
    slotMinutes: whole(intl, l.slotMinutesMin, l.slotMinutesMax),
    groupTitle: yup
      .string()
      .trim()
      .required(intl.formatMessage(messages.required))
      .matches(
        new RegExp(`^\\S{1,${l.groupTitleMax}}$`, 'u'),
        intl.formatMessage(messages.noSpaces, { max: l.groupTitleMax }),
      ),
    maxGroupSize: whole(intl, l.maxGroupSizeMin, l.maxGroupSizeMax),
  });
}

export function questionSchema(intl: IntlShape, l: PanelSetupLimits) {
  return yup.object({
    kind: yup.mixed<PanelQuestionKind>().oneOf(['CHOOSE', 'RANK', 'ABOUT']).required(),
    promptUr: text(intl, l.promptMax),
    promptEn: text(intl, l.promptMax),
    shortLabel: text(intl, l.shortLabelMax),
    options: yup
      .array()
      .of(
        yup.object({
          key: yup
            .string()
            .trim()
            .required(intl.formatMessage(messages.required))
            .matches(/^[A-Za-z]$/, intl.formatMessage(messages.keyLetter))
            .test('unique', intl.formatMessage(messages.keyTwice), function unique(v) {
              const all = ((this.from?.[1]?.value?.options ?? []) as { key: string }[]).map((o) =>
                o.key.trim().toUpperCase(),
              );
              return all.filter((k) => k === (v ?? '').trim().toUpperCase()).length < 2;
            }),
          textUr: text(intl, l.optionTextMax),
          textEn: text(intl, l.optionTextMax),
          short: text(intl, l.optionShortMax),
        }),
      )
      .test('count', '', function count(opts) {
        const min = this.parent.kind === 'RANK' ? l.rankOptionsMin : l.optionsMin;
        const n = opts?.length ?? 0;
        return n >= min && n <= l.optionsMax
          ? true
          : this.createError({ message: intl.formatMessage(messages.optionCount, { min, max: l.optionsMax }) });
      })
      .required(),
  });
}

export function competencySchema(intl: IntlShape, l: PanelSetupLimits) {
  return yup.object({
    name: text(intl, l.competencyNameMax),
    nameUr: text(intl, l.competencyNameMax),
    low: text(intl, l.competencyLevelMax),
    high: text(intl, l.competencyLevelMax),
  });
}

/** Every field name with an error, as `name` attributes ("options.1.textUr") */
function errorNames(errors: unknown, prefix = '', out = new Set<string>()): Set<string> {
  if (!errors || typeof errors !== 'object') return out;
  for (const [key, value] of Object.entries(errors as Record<string, unknown>)) {
    if (!value) continue;
    const name = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.add(name);
    else errorNames(value, name, out);
  }
  return out;
}

/** Moves the focus to the first invalid field on screen after a failed submit */
export function focusFirstError(errors: FormikErrors<unknown>, root?: HTMLElement | null) {
  const names = errorNames(errors);
  if (!names.size) return;
  const fields = Array.from((root ?? document).querySelectorAll<HTMLElement>('[name]'));
  fields.find((el) => names.has(el.getAttribute('name') ?? ''))?.focus();
}
