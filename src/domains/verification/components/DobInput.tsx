'use client';

import { ClipboardEvent, KeyboardEvent, RefObject, useRef } from 'react';

import { Stack, TextField } from '@mui/material';

import { useFormattedMessage } from '@/theme/FormattedMessage';

import messages from '../messages';
import { DobParts } from '../rules';

interface DobInputProps {
  value: DobParts;
  onChange: (value: DobParts) => void;
  onSubmit: () => void;
  error?: boolean;
  disabled?: boolean;
  dayRef?: RefObject<HTMLInputElement | null>;
}

const PARTS: Array<{ key: keyof DobParts; max: number; width: number }> = [
  { key: 'day', max: 2, width: 76 },
  { key: 'month', max: 2, width: 76 },
  { key: 'year', max: 4, width: 104 },
];

/**
 * Day, month and year in three boxes, in the order a B-form prints them. Digits only, with the
 * number keyboard; a full box moves on to the next, Backspace in an empty box goes back, and pasting
 * a whole date (12/03/2016, 12-3-2016) fills all three. Enter checks.
 */
export function DobInput({ value, onChange, onSubmit, error, disabled, dayRef }: DobInputProps) {
  const labels = {
    day: useFormattedMessage(messages.day),
    month: useFormattedMessage(messages.month),
    year: useFormattedMessage(messages.year),
  };
  const ownDay = useRef<HTMLInputElement>(null);
  const refs = {
    day: dayRef ?? ownDay,
    month: useRef<HTMLInputElement>(null),
    year: useRef<HTMLInputElement>(null),
  };

  const set = (key: keyof DobParts, raw: string, max: number, index: number) => {
    const digits = raw.replace(/\D/g, '').slice(0, max);
    onChange({ ...value, [key]: digits });
    const next = PARTS[index + 1];
    if (digits.length === max && next) refs[next.key].current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>, key: keyof DobParts, index: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit();
    } else if (e.key === 'Backspace' && !value[key] && index > 0) {
      e.preventDefault();
      refs[PARTS[index - 1].key].current?.focus();
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const m = e.clipboardData
      .getData('text')
      .trim()
      .match(/^(\d{1,2})\D+(\d{1,2})\D+(\d{4})$/);
    if (!m) return;
    e.preventDefault();
    onChange({ day: m[1], month: m[2], year: m[3] });
    refs.year.current?.focus();
  };

  return (
    <Stack direction="row" spacing={1} dir="ltr">
      {PARTS.map(({ key, max, width }, index) => (
        <TextField
          key={key}
          inputRef={refs[key]}
          label={labels[key]}
          value={value[key]}
          error={error}
          disabled={disabled}
          onChange={(e) => set(key, e.target.value, max, index)}
          onKeyDown={(e) => onKeyDown(e as KeyboardEvent<HTMLInputElement>, key, index)}
          onPaste={onPaste}
          onFocus={(e) => e.target.select()}
          placeholder={key === 'year' ? 'YYYY' : key === 'month' ? 'MM' : 'DD'}
          autoComplete="off"
          sx={{ width }}
          slotProps={{
            htmlInput: {
              inputMode: 'numeric',
              pattern: '[0-9]*',
              maxLength: max,
              'aria-label': labels[key],
              style: { fontSize: 22, letterSpacing: 2, textAlign: 'center' },
            },
          }}
        />
      ))}
    </Stack>
  );
}
