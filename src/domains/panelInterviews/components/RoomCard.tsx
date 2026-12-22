'use client';

import { useIntl } from 'react-intl';

import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { Box, Card, CardContent, Chip, Divider, LinearProgress, Stack, Typography } from '@mui/material';

import type { PanelLiveRoom } from '@/providers/service/panelInterview/panelInterview.schemas';

import messages from '../messages';
import { groupLabel, NUMERIC, showDuration, showTime } from '../utils';

/** Under this, the countdown turns amber */
const LAST_MINUTES_MS = 2 * 60 * 1000;

interface RoomCardProps {
  room: PanelLiveRoom;
  /** The server's time now */
  now: number;
  slotMinutes: number;
}

/** One panel (a room in the contract): the group inside with its countdown, the bench, and how the panel has done so far */
export function RoomCard({ room, now, slotMinutes }: RoomCardProps) {
  const intl = useIntl();
  const { current, bench } = room;

  return (
    <Card variant="outlined" sx={{ borderRadius: 3, height: '100%' }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {room.name}
          </Typography>
          {current ? (
            <Chip size="small" color="primary" label={intl.formatMessage(messages.roomBusy)} />
          ) : (
            <Chip size="small" variant="outlined" label={intl.formatMessage(messages.roomFree)} />
          )}
        </Stack>

        {current ? (
          <CurrentGroup current={current} now={now} slotMinutes={slotMinutes} />
        ) : (
          <Box sx={{ minHeight: 112, display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {intl.formatMessage(messages.noGroupIn)}
            </Typography>
          </Box>
        )}

        <Divider sx={{ my: 1.5 }} />

        <Stack spacing={0.75}>
          <Stack direction="row" justifyContent="space-between" spacing={1}>
            <Typography variant="body2" color="text.secondary">
              {intl.formatMessage(messages.bench)}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: bench ? 600 : 400 }}>
              {bench
                ? intl.formatMessage(messages.groupSeats, {
                    label: groupLabel(bench.groupNo, bench.label),
                    seats: bench.seats,
                  })
                : intl.formatMessage(messages.benchEmpty)}
            </Typography>
          </Stack>
          <Typography variant="body2">
            {intl.formatMessage(messages.decidedGroups, {
              groups: room.decidedGroups,
              students: room.decidedStudents,
            })}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {room.avgMinutesPerGroup == null
              ? intl.formatMessage(messages.avgNone)
              : intl.formatMessage(messages.avgPerGroup, {
                  minutes: intl.formatNumber(room.avgMinutesPerGroup, { maximumFractionDigits: 1 }),
                })}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

function CurrentGroup({
  current,
  now,
  slotMinutes,
}: {
  current: NonNullable<PanelLiveRoom['current']>;
  now: number;
  slotMinutes: number;
}) {
  const intl = useIntl();
  const startedAt = Date.parse(current.startedAt);
  const endsAt = Date.parse(current.endsAt);
  const left = endsAt - now;
  const over = left < 0;
  const ending = !over && left <= LAST_MINUTES_MS;
  const slotMs = endsAt - startedAt || slotMinutes * 60 * 1000;
  const progress = Math.min(100, Math.max(0, ((now - startedAt) / slotMs) * 100));
  const tone = over ? 'error' : ending ? 'warning' : 'primary';

  return (
    <Box sx={{ minHeight: 112 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
        {intl.formatMessage(messages.groupSeats, {
          label: groupLabel(current.groupNo, current.label),
          seats: current.seats,
        })}
      </Typography>
      <Stack direction="row" alignItems="baseline" spacing={1} sx={{ color: `${tone}.main` }}>
        {over ? (
          <WarningAmberRoundedIcon fontSize="small" sx={{ alignSelf: 'center' }} />
        ) : (
          <AccessTimeRoundedIcon fontSize="small" sx={{ alignSelf: 'center' }} />
        )}
        <Typography variant="h4" component="span" dir="ltr" sx={{ fontWeight: 600, ...NUMERIC }} aria-live="off">
          {over ? `+${showDuration(left)}` : showDuration(left)}
        </Typography>
        <Typography variant="body2" component="span" sx={{ fontWeight: 600 }}>
          {intl.formatMessage(over ? messages.overTime : messages.timeLeft)}
        </Typography>
      </Stack>
      <LinearProgress variant="determinate" value={progress} color={tone} sx={{ my: 1, height: 6, borderRadius: 3 }} />
      <Typography variant="caption" color="text.secondary">
        {intl.formatMessage(messages.startedAt, { time: showTime(startedAt), end: showTime(endsAt) })}
      </Typography>
    </Box>
  );
}
