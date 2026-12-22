'use client';

import { useState } from 'react';

import { useIntl, type MessageDescriptor } from 'react-intl';

import {
  Box,
  Chip,
  LinearProgress,
  MenuItem,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';

import {
  usePanelReportControllerCalibration,
  usePanelReportControllerRoster,
  type PanelCalibrationPanelist,
  type PanelDecisionMix,
} from '@/providers/service/panelInterview/panelReport';

import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi';

import { LoadError } from '../../components/LoadError';
import messages from '../../messages';
import reportMessages from '../../reportMessages';
import { NUMERIC, showRating } from '../../utils';

const FLAGGED = { bgcolor: 'warning.light', color: 'warning.contrastText', fontWeight: 700 } as const;
const TABLE_SX = {
  bgcolor: 'background.paper',
  borderRadius: 3,
  border: 1,
  borderColor: 'stroke',
} as const;

/**
 * How each panelist marks next to the other two on the same students, and a summary per panel. Flagged numbers are
 * highlighted; hover a column heading for what it means.
 */
export function PanelCalibrationView() {
  const intl = useIntl();
  const { isAuthenticated } = useAuthenticatedApi();
  const [roomId, setRoomId] = useState('');
  const [evening, setEvening] = useState('');
  const rooms = usePanelReportControllerRoster({}, { enabled: isAuthenticated });
  const query = usePanelReportControllerCalibration(
    { roomId: roomId || undefined, evening: evening || undefined },
    { enabled: isAuthenticated },
  );
  const data = query.data;
  const t = data?.thresholds;
  const none = intl.formatMessage(messages.none);
  const pct = (n: number | null) => (n == null ? none : intl.formatMessage(reportMessages.percent, { n }));
  const signed = (n: number | null) =>
    n == null ? none : `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(2)}`;
  const flagged = (p: PanelCalibrationPanelist, ...f: PanelCalibrationPanelist['flags']) =>
    f.some((x) => p.flags.includes(x)) ? FLAGGED : {};

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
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
          {(rooms.data?.panels ?? []).map((r) => (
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
          {(rooms.data?.evenings ?? []).map((d) => (
            <MenuItem key={d} value={d}>
              {d}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {intl.formatMessage(reportMessages.calIntro, { min: t?.minStudents ?? 5 })}
      </Typography>

      {query.isError && !data ? (
        <LoadError error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Box sx={{ position: 'relative' }}>
          {query.isFetching && data && (
            <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2 }} />
          )}
          {query.isPending && <Skeleton variant="rounded" height={240} />}
          {data && (
            <Stack spacing={3}>
              <Box>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  {intl.formatMessage(reportMessages.panelistsHeading)}
                </Typography>
                <TableContainer sx={TABLE_SX}>
                  <Table size="small" sx={{ '& td, & th': { whiteSpace: 'nowrap', px: 1.25 } }}>
                    <TableHead>
                      <TableRow>
                        <TableCell>{intl.formatMessage(reportMessages.colPanelist)}</TableCell>
                        <TableCell align="right">{intl.formatMessage(reportMessages.colGroups)}</TableCell>
                        <TableCell align="right">{intl.formatMessage(reportMessages.colStudents)}</TableCell>
                        {data.competencies.map((c) => (
                          <Head
                            key={c.id}
                            label={c.name}
                            help={reportMessages.helpCompetency}
                            values={{ name: c.name }}
                          />
                        ))}
                        <Head label={reportMessages.colOverall} help={reportMessages.helpOverall} />
                        <Head
                          label={reportMessages.colLeniency}
                          help={reportMessages.helpLeniency}
                          values={{ n: t?.leniency }}
                        />
                        <Head label={reportMessages.colSpread} help={reportMessages.helpSpread} />
                        <Head
                          label={reportMessages.colOnesFours}
                          help={reportMessages.helpOnesFours}
                          values={{ n: t?.extremesPercent }}
                        />
                        <Head
                          label={reportMessages.colAgreement}
                          help={reportMessages.helpAgreement}
                          values={{ n: t?.agreementPercent }}
                        />
                        <Head label={reportMessages.colAboveBelow} help={reportMessages.helpAboveBelow} />
                        <TableCell>{intl.formatMessage(reportMessages.colFlags)}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.panelists.map((p) => (
                        <TableRow key={`${p.staffUserId}|${p.roomId}|${p.position}`}>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {p.room} · {p.position}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {p.staffName}
                            </Typography>
                          </TableCell>
                          <TableCell align="right" sx={NUMERIC}>
                            {p.groups}
                          </TableCell>
                          <TableCell align="right" sx={NUMERIC}>
                            {p.students}
                          </TableCell>
                          {data.competencies.map((c) => (
                            <TableCell key={c.id} align="right" sx={NUMERIC}>
                              {showRating(p.means[c.id])}
                            </TableCell>
                          ))}
                          <TableCell align="right" sx={{ fontWeight: 600, ...NUMERIC }}>
                            {showRating(p.overall)}
                          </TableCell>
                          <TableCell align="right" sx={{ ...NUMERIC, ...flagged(p, 'LENIENT', 'HARSH') }}>
                            {signed(p.leniency)}
                          </TableCell>
                          <TableCell align="right" sx={NUMERIC}>
                            {p.spread == null ? none : p.spread.toFixed(2)}
                          </TableCell>
                          <TableCell align="right" sx={{ ...NUMERIC, ...flagged(p, 'EXTREMES') }}>
                            {pct(p.onesPercent)} / {pct(p.foursPercent)}
                          </TableCell>
                          <TableCell align="right" sx={{ ...NUMERIC, ...flagged(p, 'LOW_AGREEMENT') }}>
                            {pct(p.agreementPercent)}
                            <Typography
                              component="span"
                              variant="caption"
                              color="inherit"
                              sx={{ ml: 0.5, opacity: 0.7 }}
                            >
                              ({p.picksCompared})
                            </Typography>
                          </TableCell>
                          <TableCell align="right" sx={NUMERIC}>
                            {p.picksAboveAge} / {p.picksBelowAge}
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.5}>
                              {p.flags.map((f) => (
                                <Chip
                                  key={f}
                                  size="small"
                                  color="warning"
                                  label={intl.formatMessage(reportMessages[`flag${f}`])}
                                />
                              ))}
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                      {data.panelists.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={11 + data.competencies.length}>
                            <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                              {intl.formatMessage(reportMessages.noPanelists)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              <Box>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  {intl.formatMessage(reportMessages.panelsHeading)}
                </Typography>
                <TableContainer sx={TABLE_SX}>
                  <Table size="small" sx={{ '& td, & th': { whiteSpace: 'nowrap', px: 1.25 } }}>
                    <TableHead>
                      <TableRow>
                        <TableCell>{intl.formatMessage(reportMessages.panel)}</TableCell>
                        <Head label={reportMessages.colDecided} help={reportMessages.helpDecided} />
                        <Head label={reportMessages.colMinutes} help={reportMessages.helpMinutes} />
                        <Head label={reportMessages.colOverrides} help={reportMessages.helpOverrides} />
                        <Head label={reportMessages.colMixUnder18} help={reportMessages.helpMix} />
                        <Head label={reportMessages.colMix18} help={reportMessages.helpMix} />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.panels.map((p) => (
                        <TableRow key={p.roomId}>
                          <TableCell sx={{ fontWeight: 600 }}>{p.room}</TableCell>
                          <TableCell align="right" sx={NUMERIC}>
                            {intl.formatMessage(reportMessages.decidedInGroups, {
                              students: p.decidedStudents,
                              groups: p.decidedGroups,
                            })}
                          </TableCell>
                          <TableCell align="right" sx={NUMERIC}>
                            {p.avgMinutesPerGroup == null ? none : p.avgMinutesPerGroup.toFixed(1)}
                          </TableCell>
                          <TableCell align="right" sx={NUMERIC}>
                            {intl.formatMessage(reportMessages.overridesOf, {
                              n: p.helperOverrides,
                              of: p.majorityDecisions,
                            })}
                          </TableCell>
                          <TableCell align="right" sx={NUMERIC}>
                            {mix(p.mixUnder18, false)}
                          </TableCell>
                          <TableCell align="right" sx={NUMERIC}>
                            {mix(p.mix18Plus, true)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Stack>
          )}
        </Box>
      )}
    </Stack>
  );
}

const mix = (m: PanelDecisionMix, withN: boolean) =>
  [m['9'], m['10'], m['11'], m['12'], ...(withN ? [m.N] : [])].join(' · ');

/** A right-aligned column heading; hovering (or focusing) it explains the column */
function Head({
  label,
  help,
  values,
}: {
  label: MessageDescriptor | string;
  help: MessageDescriptor;
  values?: Record<string, string | number | undefined>;
}) {
  const intl = useIntl();
  return (
    <TableCell align="right">
      <Tooltip title={intl.formatMessage(help, values)}>
        <Box component="span" tabIndex={0} sx={{ borderBottom: '1px dotted', cursor: 'help' }}>
          {typeof label === 'string' ? label : intl.formatMessage(label)}
        </Box>
      </Tooltip>
    </TableCell>
  );
}
