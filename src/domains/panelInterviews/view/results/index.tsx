'use client';

import { useState } from 'react';

import { useIntl } from 'react-intl';

import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import {
  Box,
  InputAdornment,
  LinearProgress,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';

import type { PanelCompetency, PanelResultRow } from '@/providers/service/panelInterview/panelInterview.schemas';

import { DecisionChip } from '../../components/ClassChoiceChip';
import { LoadError } from '../../components/LoadError';
import { ResultDrawer } from '../../components/ResultDrawer';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { usePanelResults } from '../../hooks/usePanelData';
import messages from '../../messages';
import { classLabel, groupLabel, NUMERIC, showDateTime, showRating } from '../../utils';

/** Fixed columns before and after the competencies */
const FIXED_COLUMNS = 8;

/**
 * Every student in the band with the panel's decision and marks. Search by name or GR; click a student for their
 * answers, each panelist's ratings and pick, and the group's seats.
 */
export function PanelResultsView() {
  const intl = useIntl();
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search.trim(), 300);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(50);
  const [openRow, setOpenRow] = useState<PanelResultRow | null>(null);

  const query = usePanelResults({ q: q || undefined, page: page + 1, pageSize });
  const data = query.data;
  const competencies = [...(data?.competencies ?? [])].sort((a, b) => a.order - b.order);
  const rows = data?.rows ?? [];

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
        <TextField
          size="small"
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          placeholder={intl.formatMessage(messages.search)}
          slotProps={{
            htmlInput: { 'aria-label': intl.formatMessage(messages.search), autoComplete: 'off', spellCheck: false },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          sx={{ width: { xs: '100%', sm: 340 } }}
        />
        <Typography variant="body2" color="text.secondary">
          {intl.formatMessage(messages.rowHint)}
        </Typography>
      </Stack>

      {query.isError && !data ? (
        <LoadError error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <>
          {query.isError && <LoadError error={query.error} onRetry={() => void query.refetch()} />}
          <Box sx={{ position: 'relative' }}>
            {query.isFetching && data && (
              <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2 }} />
            )}
            <TableContainer sx={{ bgcolor: 'background.paper', borderRadius: 3, border: 1, borderColor: 'stroke' }}>
              <Table
                size="small"
                stickyHeader
                sx={{
                  '& td, & th': { whiteSpace: 'nowrap', px: 1.25 },
                  // The name stays in view when the competencies scroll sideways
                  '& td:first-of-type, & th:first-of-type': {
                    position: 'sticky',
                    left: 0,
                    zIndex: 1,
                    bgcolor: 'background.paper',
                    pl: 2,
                  },
                  '& th:first-of-type': { zIndex: 3 },
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>{intl.formatMessage(messages.colName)}</TableCell>
                    <TableCell>{intl.formatMessage(messages.colGr)}</TableCell>
                    <TableCell align="right">{intl.formatMessage(messages.colAge)}</TableCell>
                    <TableCell>{intl.formatMessage(messages.colClassByAge)}</TableCell>
                    <TableCell>{intl.formatMessage(messages.colDecision)}</TableCell>
                    <TableCell>{intl.formatMessage(messages.colRoomGroup)}</TableCell>
                    {competencies.map((c) => (
                      <CompetencyHead key={c.id} competency={c} />
                    ))}
                    <TableCell align="right">{intl.formatMessage(messages.colOverall)}</TableCell>
                    <TableCell>{intl.formatMessage(messages.colDecidedAt)}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {query.isPending &&
                    Array.from({ length: 8 }, (_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={FIXED_COLUMNS + competencies.length}>
                          <Skeleton variant="text" />
                        </TableCell>
                      </TableRow>
                    ))}
                  {rows.map((row) => (
                    <TableRow
                      key={row.admissionId}
                      hover
                      tabIndex={0}
                      onClick={() => setOpenRow(row)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setOpenRow(row);
                        }
                      }}
                      selected={openRow?.admissionId === row.admissionId}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell sx={{ fontWeight: 600 }}>{row.name}</TableCell>
                      <TableCell dir="ltr">{row.grNumber}</TableCell>
                      <TableCell align="right">{row.age}</TableCell>
                      <TableCell>{classLabel(intl, row.classByAge)}</TableCell>
                      <TableCell>
                        <DecisionChip decision={row.decision} classLevelCode={row.classLevelCode} />
                      </TableCell>
                      <TableCell>
                        <PanelGroup row={row} />
                      </TableCell>
                      {competencies.map((c) => (
                        <TableCell key={c.id} align="right" sx={{ ...NUMERIC }}>
                          {showRating(row.averages?.[c.id])}
                        </TableCell>
                      ))}
                      <TableCell align="right" sx={{ fontWeight: 600, ...NUMERIC }}>
                        {showRating(row.overall)}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {row.decidedAt ? showDateTime(row.decidedAt) : intl.formatMessage(messages.none)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {!query.isPending && rows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={FIXED_COLUMNS + competencies.length}>
                        <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                          {q
                            ? intl.formatMessage(messages.emptySearch, { q })
                            : intl.formatMessage(messages.emptyResults)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
          <TablePagination
            component="div"
            count={data?.total ?? 0}
            page={page}
            rowsPerPage={pageSize}
            rowsPerPageOptions={[25, 50, 100]}
            onPageChange={(_, p) => setPage(p)}
            onRowsPerPageChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(0);
            }}
          />
        </>
      )}

      <ResultDrawer row={openRow} competencies={competencies} onClose={() => setOpenRow(null)} />
    </Stack>
  );
}

/** "Panel 1 · G17", the panel alone before a group number, or a dash */
function PanelGroup({ row }: { row: PanelResultRow }) {
  const intl = useIntl();
  const label = groupLabel(row.groupNo, row.groupLabel);
  if (!row.room) return <>{label || intl.formatMessage(messages.none)}</>;
  return <>{label ? intl.formatMessage(messages.roomGroup, { room: row.room, label }) : row.room}</>;
}

/** A competency's column heading; hovering shows what a 1 and a 4 look like */
function CompetencyHead({ competency }: { competency: PanelCompetency }) {
  const intl = useIntl();
  return (
    <TableCell align="right">
      <Tooltip title={intl.formatMessage(messages.competencyHelp, { low: competency.low, high: competency.high })}>
        <span>{competency.name}</span>
      </Tooltip>
    </TableCell>
  );
}
