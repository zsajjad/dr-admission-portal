'use client';

import { useState } from 'react';

import { useIntl } from 'react-intl';

import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import {
  Alert,
  Box,
  Button,
  Chip,
  GlobalStyles,
  LinearProgress,
  MenuItem,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import {
  downloadPanelRosterCsv,
  usePanelReportControllerRoster,
  type PanelRosterGroup,
} from '@/providers/service/panelInterview/panelReport';

import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi';

import { DecisionChip } from '../../components/ClassChoiceChip';
import { LoadError } from '../../components/LoadError';
import messages from '../../messages';
import reportMessages from '../../reportMessages';
import { classLabel, NUMERIC, showTime } from '../../utils';

const STATE_COLOR = { BENCH: 'default', IN_ROOM: 'info', DECIDED: 'success', CANCELLED: 'warning' } as const;

/** Print only the roster: no sidebar, top bar, tabs or filters. */
const PRINT_STYLES = (
  <GlobalStyles
    styles={{
      '@media print': {
        'nav, header, aside, .MuiTabs-root, .MuiDrawer-root, .no-print': { display: 'none !important' },
        // The sidebar has no stable class: it is the card holding the menu's section > ul > li > a.
        'div:has(> div > section > ul > li > a), div:has(> section > ul > li > a)': { display: 'none !important' },
        'main, body': { margin: '0 !important', padding: '0 !important' },
        '.roster-group': { breakInside: 'avoid' },
      },
    }}
  />
);

/** Who sat where: per panel, every group in the order it was formed, with its seats and decisions. */
export function PanelRosterView() {
  const intl = useIntl();
  const { isAuthenticated } = useAuthenticatedApi();
  const [roomId, setRoomId] = useState('');
  const [evening, setEvening] = useState('');
  const [downloadError, setDownloadError] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const params = { roomId: roomId || undefined, evening: evening || undefined };
  const all = usePanelReportControllerRoster({}, { enabled: isAuthenticated });
  const query = usePanelReportControllerRoster(params, { enabled: isAuthenticated });
  const data = query.data;
  const rooms = all.data?.panels ?? [];
  const evenings = all.data?.evenings ?? [];

  const download = async () => {
    setDownloadError(false);
    setDownloading(true);
    try {
      await downloadPanelRosterCsv(params);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Stack spacing={2}>
      {PRINT_STYLES}
      <Stack className="no-print" direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
        <TextField
          select
          size="small"
          label={intl.formatMessage(reportMessages.panel)}
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">{intl.formatMessage(reportMessages.allPanels)}</MenuItem>
          {rooms.map((r) => (
            <MenuItem key={r.roomId} value={r.roomId}>
              {r.room}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label={intl.formatMessage(reportMessages.evening)}
          value={evening}
          onChange={(e) => setEvening(e.target.value)}
          slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">{intl.formatMessage(reportMessages.allEvenings)}</MenuItem>
          {evenings.map((d) => (
            <MenuItem key={d} value={d}>
              {d}
            </MenuItem>
          ))}
        </TextField>
        <Box sx={{ flex: 1 }} />
        <Button variant="outlined" startIcon={<PrintRoundedIcon />} onClick={() => window.print()}>
          {intl.formatMessage(reportMessages.print)}
        </Button>
        <Button
          variant="contained"
          startIcon={<DownloadRoundedIcon />}
          onClick={() => void download()}
          disabled={downloading}
        >
          {intl.formatMessage(reportMessages.downloadCsv)}
        </Button>
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {intl.formatMessage(reportMessages.rosterIntro)}
      </Typography>
      {downloadError && (
        <Alert severity="error" className="no-print" onClose={() => setDownloadError(false)}>
          {intl.formatMessage(reportMessages.downloadFailed)}
        </Alert>
      )}

      {query.isError && !data ? (
        <LoadError error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Box sx={{ position: 'relative' }}>
          {query.isFetching && data && (
            <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2 }} />
          )}
          {query.isPending && <Skeleton variant="rounded" height={240} />}
          <Stack spacing={2.5}>
            {data?.panels.map((panel) => (
              <Box
                key={panel.roomId}
                sx={{ bgcolor: 'background.paper', borderRadius: 3, border: 1, borderColor: 'stroke', p: 2 }}
              >
                <Typography variant="h6" sx={{ mb: 1 }}>
                  {panel.room}
                </Typography>
                {panel.groups.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {intl.formatMessage(reportMessages.noGroups)}
                  </Typography>
                ) : (
                  <Stack spacing={2}>
                    {panel.groups.map((g) => (
                      <RosterGroup key={g.id} group={g} />
                    ))}
                  </Stack>
                )}
              </Box>
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  );
}

function RosterGroup({ group }: { group: PanelRosterGroup }) {
  const intl = useIntl();
  const none = intl.formatMessage(messages.none);
  return (
    <Box className="roster-group">
      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.5 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, ...NUMERIC }}>
          {group.label}
        </Typography>
        <Chip
          size="small"
          variant="outlined"
          color={STATE_COLOR[group.state]}
          label={intl.formatMessage(reportMessages[`state${group.state}`])}
        />
        <Typography variant="body2" color="text.secondary" sx={NUMERIC}>
          {group.evening} ·{' '}
          {intl.formatMessage(reportMessages.groupTimes, {
            formed: showTime(group.formedAt),
            started: group.startedAt ? showTime(group.startedAt) : none,
            ended: group.endedAt ? showTime(group.endedAt) : none,
          })}
        </Typography>
      </Stack>
      <Table size="small" sx={{ '& td, & th': { whiteSpace: 'nowrap', px: 1.25 } }}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: 64 }}>{intl.formatMessage(reportMessages.colSeat)}</TableCell>
            <TableCell>{intl.formatMessage(reportMessages.colName)}</TableCell>
            <TableCell>{intl.formatMessage(reportMessages.colGr)}</TableCell>
            <TableCell align="right">{intl.formatMessage(reportMessages.colAge)}</TableCell>
            <TableCell>{intl.formatMessage(reportMessages.colClassByAge)}</TableCell>
            <TableCell>{intl.formatMessage(reportMessages.colDecision)}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {group.seats.map((s) => (
            <TableRow key={s.seatNo}>
              <TableCell sx={NUMERIC}>S{s.seatNo}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{s.name}</TableCell>
              <TableCell dir="ltr">{s.grNumber}</TableCell>
              <TableCell align="right" sx={NUMERIC}>
                {s.age}
              </TableCell>
              <TableCell>{classLabel(intl, s.classByAge)}</TableCell>
              <TableCell>
                <DecisionChip decision={s.decision} classLevelCode={s.classLevelCode} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
