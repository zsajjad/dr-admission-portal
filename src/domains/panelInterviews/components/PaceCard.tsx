'use client';

import { useIntl } from 'react-intl';

import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Box, Button, Card, CardContent, Stack, TextField, Tooltip, Typography } from '@mui/material';

import type { PanelLive } from '@/providers/service/panelInterview/panelInterview.schemas';

import messages from '../messages';
import { computePace, NUMERIC, Pace, showTime, todayAt, toHhmm } from '../utils';

interface PaceCardProps {
  live: PanelLive;
  /** The server's time now */
  now: number;
  /** The start time the admin entered, if any */
  startAt: number | null;
  onStartAt: (at: number | null) => void;
}

/** Throughput, the projected finish, and where that lands against the 3-hour limit */
export function PaceCard({ live, now, startAt, onStartAt }: PaceCardProps) {
  const intl = useIntl();
  const firstAnswerAt = live.firstAnswerAt ? Date.parse(live.firstAnswerAt) : null;
  const start = startAt ?? firstAnswerAt;
  const pace = start != null ? computePace(start, now, live.projectedFinishAt) : null;
  const finish = live.projectedFinishAt ? Date.parse(live.projectedFinishAt) : null;
  const remaining = live.totals.answered - live.totals.decided;

  return (
    <Card variant="outlined" sx={{ borderRadius: 3, height: '100%' }}>
      <CardContent>
        <Box component="dl" sx={{ m: 0 }}>
          <Stat
            label={intl.formatMessage(messages.throughput)}
            value={intl.formatNumber(live.throughputPerHour, { maximumFractionDigits: 0 })}
            help={intl.formatMessage(messages.throughputHelp)}
          />
          <Stat
            label={intl.formatMessage(messages.projectedFinish)}
            value={finish != null ? showTime(finish) : intl.formatMessage(messages.projectedNone)}
            help={intl.formatMessage(messages.projectedFinishHelp)}
          />
          <Stat
            label={intl.formatMessage(messages.limit)}
            value={pace ? showTime(pace.limitEnd) : intl.formatMessage(messages.none)}
            help={
              start == null
                ? intl.formatMessage(messages.limitNotSet)
                : startAt != null
                  ? intl.formatMessage(messages.limitFromStartTime, { time: showTime(startAt) })
                  : intl.formatMessage(messages.limitFromFirstAnswer, { time: showTime(start) })
            }
          />
        </Box>

        {pace && <PaceBar pace={pace} />}

        <Verdict pace={pace} remaining={remaining} answered={live.totals.answered} />

        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
          <TextField
            type="time"
            size="small"
            label={intl.formatMessage(messages.startTime)}
            helperText={intl.formatMessage(messages.startTimeHelp)}
            value={startAt != null ? toHhmm(startAt) : ''}
            onChange={(e) => onStartAt(e.target.value ? todayAt(e.target.value) : null)}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { step: 300 } }}
            sx={{ width: 180 }}
          />
          {startAt != null && (
            <Button size="small" onClick={() => onStartAt(null)} sx={{ mb: 2.5 }}>
              {intl.formatMessage(messages.startTimeClear)}
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

/** A label with its explanation on the left and the number on the right */
function Stat({ label, value, help }: { label: string; value: string; help: string }) {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="center"
      spacing={2}
      sx={{ py: 1, borderBottom: 1, borderColor: 'divider', '&:first-of-type': { pt: 0 } }}
    >
      <Box>
        <Typography component="dt" variant="body2" sx={{ fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.3 }}>
          {help}
        </Typography>
      </Box>
      <Typography
        component="dd"
        variant="h5"
        dir="ltr"
        sx={{ m: 0, fontWeight: 600, ...NUMERIC, whiteSpace: 'nowrap', color: 'primary.main' }}
      >
        {value}
      </Typography>
    </Stack>
  );
}

/**
 * One line from the start to past the limit: the time so far in green, the projected rest in gold (red past the
 * limit), and a marker at the limit.
 */
function PaceBar({ pace }: { pace: Pace }) {
  const intl = useIntl();
  const { start, limitEnd, now, finish } = pace;
  const last = Math.max(limitEnd, finish ?? 0, now);
  const end = last + (last - start) * 0.04;
  const pct = (t: number) => `${Math.min(100, Math.max(0, ((t - start) / (end - start)) * 100))}%`;
  const width = (from: number, to: number) =>
    `${Math.max(0, ((Math.min(to, end) - Math.max(from, start)) / (end - start)) * 100)}%`;
  const projectedTo = finish != null && finish > now ? finish : null;
  /** Centres a label on its time, but keeps it inside the bar at either end; past the start label when close to it */
  const edgeShift = (time: number) => {
    const at = (time - start) / (end - start);
    if (at < 0.15) return at < 0.08 ? 'translateX(48px)' : 'translateX(0)';
    return at > 0.88 ? 'translateX(-100%)' : 'translateX(-50%)';
  };

  const label = intl.formatMessage(messages.paceAria, {
    start: showTime(start),
    now: showTime(now),
    finish: finish != null ? showTime(finish) : intl.formatMessage(messages.projectedNone),
    limit: showTime(limitEnd),
  });

  return (
    <Box sx={{ mt: 3 }}>
      <Box role="img" aria-label={label} sx={{ position: 'relative', height: 44 }}>
        {/* The limit's label sits above its marker */}
        <Typography
          variant="caption"
          sx={{
            position: 'absolute',
            top: 0,
            left: pct(limitEnd),
            transform: 'translateX(-50%)',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          {intl.formatMessage(messages.barLimit, { time: showTime(limitEnd) })}
        </Typography>
        <Box
          sx={{
            position: 'absolute',
            top: 22,
            left: 0,
            right: 0,
            height: 14,
            borderRadius: 1,
            bgcolor: 'stroke',
            overflow: 'hidden',
          }}
        >
          <Tooltip title={`${intl.formatMessage(messages.barElapsed)}: ${showTime(start)}–${showTime(now)}`}>
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                width: width(start, now),
                bgcolor: 'primary.main',
              }}
            />
          </Tooltip>
          {projectedTo != null && (
            <>
              <Tooltip
                title={`${intl.formatMessage(messages.barProjected)}: ${showTime(now)}–${showTime(projectedTo)}`}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    // A 2px gap after the green
                    left: `calc(${pct(now)} + 2px)`,
                    width: `calc(${width(now, Math.min(projectedTo, limitEnd))} - 2px)`,
                    bgcolor: 'brand.gold',
                  }}
                />
              </Tooltip>
              {projectedTo > limitEnd && (
                <Tooltip
                  title={`${intl.formatMessage(messages.barProjected)}: ${showTime(Math.max(now, limitEnd))}–${showTime(projectedTo)}`}
                >
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: pct(Math.max(now, limitEnd)),
                      width: width(Math.max(now, limitEnd), projectedTo),
                      bgcolor: 'error.main',
                      backgroundImage:
                        'repeating-linear-gradient(45deg, rgba(255,255,255,0.35) 0 3px, transparent 3px 7px)',
                    }}
                  />
                </Tooltip>
              )}
            </>
          )}
        </Box>
        {/* The limit marker */}
        <Box
          sx={{
            position: 'absolute',
            top: 18,
            height: 22,
            left: pct(limitEnd),
            width: 0,
            borderLeft: '2px dashed',
            borderColor: 'text.primary',
          }}
        />
      </Box>
      <Box sx={{ position: 'relative', height: 20, mt: 0.5 }}>
        <Typography variant="caption" color="text.secondary" sx={{ position: 'absolute', left: 0 }}>
          {showTime(start)}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ position: 'absolute', left: pct(now), transform: edgeShift(now), whiteSpace: 'nowrap' }}
        >
          {intl.formatMessage(messages.barNow)} {showTime(now)}
        </Typography>
      </Box>
      <Stack direction="row" spacing={2} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
        <Legend color="primary.main" label={intl.formatMessage(messages.barElapsed)} />
        <Legend color="brand.gold" label={intl.formatMessage(messages.barProjected)} />
      </Stack>
    </Box>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <Stack direction="row" spacing={0.75} alignItems="center">
      <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: color }} />
      <Typography variant="caption">{label}</Typography>
    </Stack>
  );
}

/** One line: on track, over the limit, all through, or too early to tell. Always an icon and words. */
function Verdict({ pace, remaining, answered }: { pace: Pace | null; remaining: number; answered: number }) {
  const intl = useIntl();
  let tone: 'success.main' | 'error.main' | 'text.secondary' = 'text.secondary';
  let Icon = InfoOutlinedIcon;
  let text: string;

  if (answered > 0 && remaining <= 0) {
    tone = 'success.main';
    Icon = CheckCircleOutlineRoundedIcon;
    text = intl.formatMessage(messages.allThrough);
  } else if (pace?.spareMinutes == null) {
    text = pace ? intl.formatMessage(messages.cantProject) : intl.formatMessage(messages.limitNoStart);
  } else if (pace.spareMinutes >= 0) {
    tone = 'success.main';
    Icon = CheckCircleOutlineRoundedIcon;
    text = intl.formatMessage(messages.onTrack, { minutes: pace.spareMinutes });
  } else {
    tone = 'error.main';
    Icon = ErrorOutlineRoundedIcon;
    text = intl.formatMessage(messages.overLimit, { minutes: -pace.spareMinutes });
  }

  return (
    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2, color: tone }}>
      <Icon fontSize="small" />
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {text}
      </Typography>
    </Stack>
  );
}
