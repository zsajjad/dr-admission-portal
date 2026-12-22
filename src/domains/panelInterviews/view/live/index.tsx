'use client';

import { useIntl } from 'react-intl';

import { Alert, Box, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';

import { extractNetworkError } from '@/utils/extractNetworkError';

import { LoadError } from '../../components/LoadError';
import { PaceCard } from '../../components/PaceCard';
import { RoomCard } from '../../components/RoomCard';
import { TotalsRow } from '../../components/TotalsRow';
import { useNow } from '../../hooks/useNow';
import { usePanelLive } from '../../hooks/usePanelData';
import { useStartTime } from '../../hooks/useStartTime';
import messages from '../../messages';
import { showClockTime } from '../../utils';

/**
 * The evening at a glance, for the coordinator: totals, every room with the group inside and its countdown, the bench,
 * and the pace against the 3-hour limit. Refreshes every 5 seconds; the countdowns tick every second on the server's
 * clock.
 */
export function PanelLiveBoard() {
  const intl = useIntl();
  const live = usePanelLive();
  const tick = useNow(1000);
  const { startAt, setStartAt } = useStartTime();
  const now = tick + live.clockOffsetMs;
  const data = live.data;

  if (live.isPending && !live.isError) return <LiveSkeleton />;
  if (!data) return <LoadError error={live.error} onRetry={() => void live.refetch()} />;

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        spacing={1}
      >
        <Typography variant="body2" color="text.secondary">
          {/* The session's name may be Urdu: keep it from reordering the English around it */}
          <bdi>{data.sessionName}</bdi>
          {' · '}
          {intl.formatMessage(messages.liveIntro, { slot: data.slotMinutes })}
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <Box
            aria-hidden
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: live.isError ? 'error.main' : 'success.main',
              opacity: live.isFetching ? 0.4 : 1,
              transition: 'opacity 0.3s',
            }}
          />
          <Typography variant="caption" color="text.secondary" dir="ltr">
            {intl.formatMessage(messages.updatedAt, { time: showClockTime(live.dataUpdatedAt) })}
          </Typography>
        </Stack>
      </Stack>

      {live.isError && (
        <Alert severity="warning" sx={{ borderRadius: 3 }}>
          {intl.formatMessage(messages.staleWarning, {
            error: extractNetworkError(live.error) || intl.formatMessage(messages.unknownError),
            time: showClockTime(live.dataUpdatedAt),
          })}
        </Alert>
      )}

      <TotalsRow totals={data.totals} />

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, alignItems: 'start' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
            {intl.formatMessage(messages.rooms)}
          </Typography>
          {data.rooms.length === 0 ? (
            <Card variant="outlined" sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography color="text.secondary">{intl.formatMessage(messages.noRooms)}</Typography>
              </CardContent>
            </Card>
          ) : (
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' } }}>
              {data.rooms.map((room) => (
                <RoomCard key={room.id} room={room} now={now} slotMinutes={data.slotMinutes} />
              ))}
            </Box>
          )}
        </Box>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
            {intl.formatMessage(messages.pace)}
          </Typography>
          <PaceCard live={data} now={now} startAt={startAt} onStartAt={setStartAt} />
        </Box>
      </Box>
    </Stack>
  );
}

function LiveSkeleton() {
  return (
    <Stack spacing={2.5}>
      <Skeleton variant="text" width={320} />
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
        }}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} variant="rounded" height={112} sx={{ borderRadius: 3 }} />
        ))}
      </Box>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' } }}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' } }}>
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} variant="rounded" height={260} sx={{ borderRadius: 3 }} />
          ))}
        </Box>
        <Skeleton variant="rounded" height={360} sx={{ borderRadius: 3 }} />
      </Box>
    </Stack>
  );
}
