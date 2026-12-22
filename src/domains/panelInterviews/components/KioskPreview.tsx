'use client';

import { Box, Stack } from '@mui/material';

import type { PanelQuestionKind, PanelSetupOption } from '@/providers/service/panelInterview/panelSetup';

/**
 * The WR1 kiosk's own words, from dr-staff-app (src/features/panel-kiosk/messages.ts): the preview shows students'
 * screen as it is, Urdu first and English under it.
 */
// cspell:disable -- Urdu text
const KIOSK_WORDS = {
  progress: { ur: 'سوال {n} از {total}', en: 'Question {n} of {total}' },
  CHOOSE: { ur: 'ایک جواب چنیں', en: 'Choose one' },
  RANK: { ur: 'ترتیب سے چھوئیں: سب سے اہم پہلے', en: 'Tap in order: most important first' },
  ABOUT: { ur: 'اپنے بارے میں: ایک چنیں', en: 'About you: choose one' },
  back: { ur: 'پیچھے', en: 'Back' },
  next: { ur: 'آگے', en: 'Next' },
} as const;
// cspell:enable

/** The kiosk's colours (dr-staff-app styles.css, light) */
const K = { primary: '#0f4d3a', line: '#e6decb', page: '#faf7f0', muted: '#6b6a62' };

/** The kiosk sets Urdu in Naskh (more compact than the portal's Nastaliq); these are its fallbacks */
const NASKH = "'DR Naskh', 'Noto Naskh Arabic', 'Geeza Pro', 'Segoe UI', Tahoma, sans-serif";

const fill = (text: string, vars: Record<string, number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

function Two({ ur, en, size = 1 }: { ur: string; en: string; size?: number }) {
  return (
    <Stack alignItems="center" spacing={0.25} sx={{ textAlign: 'center', minWidth: 0 }}>
      <Box component="span" lang="ur" dir="rtl" sx={{ fontFamily: NASKH, fontSize: `${size}rem`, lineHeight: 1.6 }}>
        {ur}
      </Box>
      <Box
        component="span"
        lang="en"
        dir="ltr"
        sx={{ fontSize: `${size * 0.62}rem`, color: K.muted, lineHeight: 1.35 }}
      >
        {en}
      </Box>
    </Stack>
  );
}

/** An option text longer than this (in either language) switches to the kiosk's long layout (as KioskScreen.tsx). */
const LONG_OPTION = 70;

export interface KioskPreviewProps {
  kind: PanelQuestionKind;
  promptUr: string;
  promptEn: string;
  options: PanelSetupOption[];
  /** 1-based place among the active questions, and how many there are */
  n: number;
  total: number;
  /** For a RANK, the keys tapped so far (best first) to show the numbers */
  rankSample?: string;
  /** For CHOOSE and ABOUT, the key to show as chosen */
  chosen?: string;
  /** Shown for an empty text */
  emptyText?: string;
}

/**
 * One question as the WR1 tablet shows it: progress, the kind's hint, the Urdu prompt with the English under it, and
 * the options as large buttons in two columns (right to left). A scaled-down look, not the kiosk itself.
 */
export function KioskPreview({
  kind,
  promptUr,
  promptEn,
  options,
  n,
  total,
  rankSample,
  chosen,
  emptyText = '',
}: KioskPreviewProps) {
  const rank = kind === 'RANK';
  const hint = KIOSK_WORDS[kind];
  // As the kiosk: an option longer than LONG_OPTION (either language) switches to the compact 2 x 2 layout, smaller
  // type and rows as tall as their text, so a paragraph-long option shows in full instead of being cut off.
  const long = options.some((o) => Math.max(o.textUr.length, o.textEn.length) > LONG_OPTION);
  return (
    <Box
      dir="rtl"
      role="group"
      aria-label={`${fill(KIOSK_WORDS.progress.en, { n, total })}: ${promptEn}`}
      sx={{
        border: `1px solid ${K.line}`,
        borderRadius: 3,
        bgcolor: K.page,
        overflow: 'hidden',
        minHeight: 360,
        display: 'grid',
        gridTemplateRows: long ? 'auto auto auto' : 'auto minmax(0, 1fr) auto',
        color: '#1d1d1b',
      }}
    >
      <Box sx={{ px: 2, py: 1, borderBottom: `1px solid ${K.line}`, bgcolor: '#fff' }}>
        <Two
          ur={fill(KIOSK_WORDS.progress.ur, { n, total })}
          en={fill(KIOSK_WORDS.progress.en, { n, total })}
          size={0.8}
        />
        <Box sx={{ mt: 0.5, height: 4, borderRadius: 2, bgcolor: K.line, overflow: 'hidden' }}>
          <Box sx={{ height: '100%', width: `${total ? (n / total) * 100 : 0}%`, bgcolor: K.primary }} />
        </Box>
      </Box>

      <Stack sx={{ p: 1.5, minHeight: 0 }} spacing={1}>
        <Box sx={{ color: K.primary }}>
          <Two ur={hint.ur} en={hint.en} size={0.75} />
        </Box>
        <Two ur={promptUr || emptyText} en={promptEn || emptyText} size={1.15} />
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gridAutoRows: long ? 'auto' : 'minmax(0, 1fr)',
            gap: 1,
            flex: 1,
            minHeight: 0,
          }}
        >
          {options.map((o) => {
            const pos = rank ? (rankSample ?? '').indexOf(o.key) : -1;
            const on = rank ? pos >= 0 : chosen === o.key;
            return (
              <Box
                key={o.key}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: long ? '24px minmax(0, 1fr)' : '28px minmax(0, 1fr) 28px',
                  alignItems: long ? 'start' : 'center',
                  gap: 0.5,
                  px: 1,
                  py: 0.5,
                  minHeight: 56,
                  borderRadius: 2.5,
                  border: `2px solid ${on ? K.primary : K.line}`,
                  bgcolor: on ? 'rgba(15, 77, 58, 0.08)' : '#fff',
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 24,
                    height: 24,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: rank ? 1.5 : '50%',
                    border: `2px solid ${on ? K.primary : '#cfc6b2'}`,
                    bgcolor: on ? K.primary : 'transparent',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  {rank && on ? pos + 1 : on ? '✓' : ''}
                </Box>
                <Two ur={o.textUr || emptyText} en={o.textEn || emptyText} size={long ? 0.7 : 0.85} />
              </Box>
            );
          })}
        </Box>
      </Stack>

      <Stack
        direction="row"
        justifyContent="space-between"
        sx={{ px: 1.5, py: 1, borderTop: `1px solid ${K.line}`, bgcolor: '#fff' }}
      >
        <Box sx={{ px: 1.5, py: 0.5, borderRadius: 2, border: `1px solid ${K.line}` }}>
          <Two ur={KIOSK_WORDS.back.ur} en={KIOSK_WORDS.back.en} size={0.75} />
        </Box>
        <Box
          sx={{
            px: 1.5,
            py: 0.5,
            borderRadius: 2,
            bgcolor: K.primary,
            color: '#fff',
            '& [lang=en]': { color: '#d9e7df' },
          }}
        >
          <Two ur={KIOSK_WORDS.next.ur} en={KIOSK_WORDS.next.en} size={0.75} />
        </Box>
      </Stack>
    </Box>
  );
}
