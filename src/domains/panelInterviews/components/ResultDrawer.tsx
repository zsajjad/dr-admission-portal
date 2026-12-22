'use client';

import { ReactNode } from 'react';

import { useIntl } from 'react-intl';

import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  alpha,
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import {
  PanelPosition,
  type PanelCompetency,
  type PanelResultDetail,
  type PanelResultRow,
} from '@/providers/service/panelInterview/panelInterview.schemas';

import { usePanelResult } from '../hooks/usePanelData';
import messages from '../messages';
import { classLabel, groupLabel, NUMERIC, showDateTime, showRating } from '../utils';

import { DecisionChip } from './ClassChoiceChip';
import { LoadError } from './LoadError';
import { SheetPhotos } from './SheetPhotos';

const POSITIONS = [PanelPosition.A, PanelPosition.B, PanelPosition.C];

/** Light to dark green for ratings 1 to 4 */
const RATING_ALPHA = [0.08, 0.18, 0.32, 0.5];

interface ResultDrawerProps {
  /** The row clicked; the drawer is closed when null */
  row: PanelResultRow | null;
  competencies: PanelCompetency[];
  onClose: () => void;
}

/** One student: the decision, each panelist's ratings and class pick, the group's seats, and the answers */
export function ResultDrawer({ row, competencies, onClose }: ResultDrawerProps) {
  const intl = useIntl();
  const query = usePanelResult(row?.admissionId ?? null);
  const detail = query.data && query.data.row.admissionId === row?.admissionId ? query.data : undefined;
  const shown = detail?.row ?? row;

  return (
    <Drawer
      anchor="right"
      open={!!row}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: '100%', sm: 620 } } } }}
    >
      {shown && (
        <Stack spacing={2.5} sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {shown.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <span dir="ltr">{shown.grNumber}</span>
                {' · '}
                {intl.formatMessage(messages.ageYears, { age: shown.age })}
                {' · '}
                {intl.formatMessage(messages.colClassByAge)}: {classLabel(intl, shown.classByAge)}
              </Typography>
            </Box>
            <IconButton onClick={onClose} aria-label={intl.formatMessage(messages.close)}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>

          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
            <DecisionChip decision={shown.decision} classLevelCode={shown.classLevelCode} />
            {shown.decidedAt && (
              <Typography variant="body2" color="text.secondary">
                {intl.formatMessage(messages.decidedOn, { time: showDateTime(shown.decidedAt) })}
              </Typography>
            )}
            <Typography variant="body2">
              {intl.formatMessage(messages.colOverall)}: <strong>{showRating(shown.overall)}</strong>
            </Typography>
          </Stack>

          {query.isError && !detail ? (
            <LoadError error={query.error} onRetry={() => void query.refetch()} />
          ) : !detail ? (
            <DetailSkeleton />
          ) : (
            <>
              <Section title={intl.formatMessage(messages.marks)}>
                <Marks detail={detail} competencies={competencies} />
              </Section>
              <Section title={intl.formatMessage(messages.group)}>
                <Seats detail={detail} />
              </Section>
              <Section title={intl.formatMessage(messages.answers)}>
                <Answers detail={detail} />
              </Section>
            </>
          )}
        </Stack>
      )}
    </Drawer>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box component="section">
      <Divider sx={{ mb: 2 }} />
      <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600, mb: 1 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function DetailSkeleton() {
  return (
    <Stack spacing={1.5}>
      <Skeleton variant="rounded" height={180} sx={{ borderRadius: 2 }} />
      <Skeleton variant="rounded" height={90} sx={{ borderRadius: 2 }} />
      <Skeleton variant="rounded" height={220} sx={{ borderRadius: 2 }} />
    </Stack>
  );
}

/** Competencies down, panelists A, B, C across, then the average; the class picks at the bottom */
function Marks({ detail, competencies }: { detail: PanelResultDetail; competencies: PanelCompetency[] }) {
  const intl = useIntl();
  if (detail.ratings.length === 0 && detail.picks.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {intl.formatMessage(messages.marksEmpty)}
      </Typography>
    );
  }

  const rating = (position: PanelPosition, competencyId: string) =>
    detail.ratings.find((r) => r.position === position && r.competencyId === competencyId)?.rating;
  const pick = (position: PanelPosition) => detail.picks.find((p) => p.position === position)?.choice;
  const staff = (position: PanelPosition) => {
    const names = new Set(
      [...detail.ratings, ...detail.picks].filter((m) => m.position === position).map((m) => m.staffName),
    );
    return [...names].filter(Boolean).join(', ');
  };
  // Competencies rated but missing from the list (e.g. switched off since) still show
  const known = new Set(competencies.map((c) => c.id));
  const extra = [...new Set(detail.ratings.map((r) => r.competencyId))]
    .filter((id) => !known.has(id))
    .map((id) => ({ id, name: id }));
  const rowsToShow = [...competencies.map((c) => ({ id: c.id, name: c.name })), ...extra];

  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{intl.formatMessage(messages.competency)}</TableCell>
            {POSITIONS.map((p) => (
              <TableCell key={p} align="center">
                <Box sx={{ fontWeight: 600 }}>{intl.formatMessage(messages.position, { position: p })}</Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 400 }}>
                  {staff(p) || intl.formatMessage(messages.none)}
                </Typography>
              </TableCell>
            ))}
            <TableCell align="center">{intl.formatMessage(messages.average)}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rowsToShow.map((c) => (
            <TableRow key={c.id}>
              <TableCell>{c.name}</TableCell>
              {POSITIONS.map((p) => (
                <TableCell key={p} align="center">
                  <RatingBox value={rating(p, c.id)} />
                </TableCell>
              ))}
              <TableCell align="center" sx={{ fontWeight: 600, ...NUMERIC }}>
                {showRating(detail.row.averages?.[c.id])}
              </TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell sx={{ fontWeight: 600 }}>{intl.formatMessage(messages.classPick)}</TableCell>
            {POSITIONS.map((p) => {
              const choice = pick(p);
              return (
                <TableCell key={p} align="center">
                  {choice ? (
                    <Chip size="small" variant="outlined" label={classLabel(intl, choice)} />
                  ) : (
                    intl.formatMessage(messages.none)
                  )}
                </TableCell>
              );
            })}
            <TableCell />
          </TableRow>
        </TableBody>
      </Table>
    </Box>
  );
}

function RatingBox({ value }: { value: number | undefined }) {
  if (value == null) {
    return (
      <Typography component="span" color="text.secondary">
        —
      </Typography>
    );
  }
  return (
    <Box
      component="span"
      sx={(theme) => ({
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 28,
        height: 28,
        borderRadius: 1,
        fontWeight: 600,
        ...NUMERIC,
        color: theme.palette.primary.dark,
        bgcolor: alpha(theme.palette.primary.main, RATING_ALPHA[Math.min(4, Math.max(1, value)) - 1]),
      })}
    >
      {value}
    </Box>
  );
}

/** The group's seats in order, this student marked */
function Seats({ detail }: { detail: PanelResultDetail }) {
  const intl = useIntl();
  const { group } = detail;
  if (!group) {
    return (
      <Typography variant="body2" color="text.secondary">
        {intl.formatMessage(messages.groupNone)}
      </Typography>
    );
  }
  const seats = [...group.seats].sort((a, b) => a.seatNo - b.seatNo);
  return (
    <Stack spacing={1}>
      <Typography variant="body2">
        {intl.formatMessage(messages.roomGroup, { room: group.room, label: groupLabel(group.groupNo, group.label) })}
      </Typography>
      <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {seats.map((seat) => {
          const isThis = seat.admissionId ? seat.admissionId === detail.row.admissionId : seat.name === detail.row.name;
          return (
            <Box
              component="li"
              key={seat.seatNo}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.25,
                py: 0.5,
                borderRadius: 2,
                border: 1,
                borderColor: isThis ? 'primary.main' : 'stroke',
                bgcolor: isThis ? 'brand.goldSoft' : 'background.paper',
              }}
            >
              <Box
                component="span"
                sx={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 600,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                }}
              >
                {seat.seatNo}
              </Box>
              <Typography variant="body2" sx={{ fontWeight: isThis ? 600 : 400 }}>
                {seat.name}
                {isThis && (
                  <Typography component="span" variant="caption" color="text.secondary">
                    {` (${intl.formatMessage(messages.thisStudent)})`}
                  </Typography>
                )}
              </Typography>
            </Box>
          );
        })}
      </Box>
      <Typography variant="caption" color="text.secondary">
        {intl.formatMessage(messages.seatsHelp)}
      </Typography>
      <SheetPhotos photos={group.photos} />
    </Stack>
  );
}

/** Each question's short label and the answer, in questionnaire order */
function Answers({ detail }: { detail: PanelResultDetail }) {
  const intl = useIntl();
  if (detail.answers.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {intl.formatMessage(messages.answersNone)}
      </Typography>
    );
  }
  const answers = [...detail.answers].sort((a, b) => a.order - b.order);
  return (
    <Box component="dl" sx={{ m: 0 }}>
      {answers.map((a) => (
        <Box key={a.questionId} sx={{ py: 1, borderBottom: 1, borderColor: 'divider' }}>
          <Stack component="dt" direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 20 }}>
              {a.order}.
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {a.shortLabel}
            </Typography>
            <Chip
              size="small"
              variant="outlined"
              label={intl.formatMessage(messages[`kind${a.kind}` as 'kindCHOOSE'])}
              sx={{ height: 20, fontSize: 11 }}
            />
          </Stack>
          <Typography component="dd" variant="body2" sx={{ m: 0, pl: '28px' }}>
            {a.valueText || a.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
