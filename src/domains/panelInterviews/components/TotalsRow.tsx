'use client';

import { useIntl } from 'react-intl';

import { Box, Card, CardContent, Typography } from '@mui/material';

import type { PanelLiveTotals } from '@/providers/service/panelInterview/panelInterview.schemas';

import messages from '../messages';
import { NUMERIC } from '../utils';

type MessageKey = keyof typeof messages;

const TILES: { key: keyof PanelLiveTotals; label: MessageKey; help: MessageKey }[] = [
  { key: 'inBand', label: 'totalInBand', help: 'totalInBandHelp' },
  { key: 'answered', label: 'totalAnswered', help: 'totalAnsweredHelp' },
  { key: 'waiting', label: 'totalWaiting', help: 'totalWaitingHelp' },
  { key: 'inGroups', label: 'totalInGroups', help: 'totalInGroupsHelp' },
  { key: 'decided', label: 'totalDecided', help: 'totalDecidedHelp' },
];

/** The evening in five numbers: in band, answered, waiting, in groups, decided */
export function TotalsRow({ totals }: { totals: PanelLiveTotals }) {
  const intl = useIntl();
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: 'grid',
        gap: 2,
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
      }}
    >
      {TILES.map((tile) => (
        <Card key={tile.key} variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
            <Typography component="dt" variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              {intl.formatMessage(messages[tile.label])}
            </Typography>
            <Typography component="dd" variant="h4" sx={{ m: 0, fontWeight: 600, ...NUMERIC, color: 'primary.main' }}>
              {intl.formatNumber(totals[tile.key])}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {intl.formatMessage(messages[tile.help])}
            </Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
