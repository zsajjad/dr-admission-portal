'use client';

import { ReactNode, useEffect, useMemo, useState } from 'react';

import { useIntl } from 'react-intl';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  Tooltip,
  Typography,
} from '@mui/material';

import { BranchFilter } from '@/components/BranchFilter';
import { PageHeading } from '@/components/PageHeading';
import { RequirePermission } from '@/components/RequirePermission';

import {
  FamilyReminderAudience,
  FamilyReminderBlock,
  FamilyReminderSendResult,
  FamilyReminderStage,
} from '@/providers/service/app.schemas';
import {
  useFamilyRemindersControllerFindAll,
  useFamilyRemindersControllerReturning,
  useFamilyRemindersControllerSend,
} from '@/providers/service/family-reminders/family-reminders';

import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi';
import { useListingFilters } from '@/hooks/useListingFilters';

import { extractNetworkError } from '@/utils/extractNetworkError';

import messages from '../messages';
import { REMINDERS_READ, useRemindersAccess } from '../permissions';

type Tab = 'returning' | 'website';

/** One row as the shared table draws it. */
interface Row {
  key: string;
  phone?: string;
  cells: ReactNode[];
  remindersSent: number;
  lastRemindedAt?: string;
  block?: FamilyReminderBlock;
  nextReminderAt?: string;
}

const BAND_SETS = { green: 'GREEN', greenAmber: 'GREEN,AMBER', all: 'GREEN,AMBER,RED,NO_RECORD' } as const;
const BAND_COLOR: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
  GREEN: 'success',
  AMBER: 'warning',
  RED: 'error',
  NO_RECORD: 'default',
};

/** `3001234567` → `0300-1234567`. */
const showPhone = (phone?: string) => (phone ? `0${phone.slice(0, 3)}-${phone.slice(3)}` : '');
const showDate = (iso?: string) =>
  iso
    ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(
        new Date(iso),
      )
    : '';

/**
 * Two lists of families who haven't done this session's admission yet, and a WhatsApp reminder to the ones staff
 * pick. Last session's students come first: bringing the strongest back matters most. Each send goes through core,
 * which checks every number again and keeps the spacing and the cap.
 */
export function Reminders() {
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const tab: Tab = params.get('tab') === 'website' ? 'website' : 'returning';

  return (
    <Stack>
      <PageHeading heading={messages.title} />
      <RequirePermission anyOf={REMINDERS_READ}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: 820 }}>
          {intl.formatMessage(messages.intro)}
        </Typography>
        <Box sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tab}
            onChange={(_, value: Tab) => router.replace(value === 'website' ? `${pathname}?tab=website` : pathname)}
          >
            <Tab value="returning" label={intl.formatMessage(messages.tabReturning)} />
            <Tab value="website" label={intl.formatMessage(messages.tabWebsite)} />
          </Tabs>
        </Box>
        {tab === 'returning' ? <ReturningList /> : <WebsiteList />}
      </RequirePermission>
    </Stack>
  );
}

function ReturningList() {
  const intl = useIntl();
  const { isAuthenticated } = useAuthenticatedApi();
  const { filters } = useListingFilters<{ branchId?: string }>();
  const [bands, setBands] = useState<keyof typeof BAND_SETS>('green');
  const [maxRank, setMaxRank] = useState<number | ''>('');
  const [onlyRemindable, setOnlyRemindable] = useState(false);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(50);

  const query = useFamilyRemindersControllerReturning(
    {
      bands: BAND_SETS[bands],
      maxBranchRank: maxRank || undefined,
      branchId: filters.branchId || undefined,
      onlyRemindable,
      skip: page * pageSize,
      take: pageSize,
    },
    { query: { enabled: isAuthenticated } },
  );
  const data = query.data;

  const rows: Row[] = (data?.data ?? []).map((s) => ({
    key: s.studentId,
    phone: s.phone,
    remindersSent: s.remindersSent,
    lastRemindedAt: s.lastRemindedAt,
    block: s.block,
    nextReminderAt: s.nextReminderAt,
    cells: [
      <span key="gr" dir="ltr">
        {s.grNumber}
      </span>,
      s.name,
      s.classLevelCode,
      s.branchCode,
      <Stack key="res" direction="row" spacing={1} alignItems="center">
        <Chip
          size="small"
          color={BAND_COLOR[s.band] ?? 'default'}
          label={intl.formatMessage(messages[`band${s.band}` as 'bandGREEN'])}
        />
        {s.scorePct !== undefined && <span dir="ltr">{s.scorePct}%</span>}
      </Stack>,
      s.branchRank !== undefined
        ? intl.formatMessage(messages.rankOf, { rank: s.branchRank, of: s.rankedOf ?? '?' })
        : '',
    ],
  }));

  return (
    <Stack spacing={2}>
      {data && (
        <Typography variant="body2">
          {intl.formatMessage(messages.returningHelp, { session: data.fromSessionName })}
        </Typography>
      )}
      <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap alignItems="center">
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>{intl.formatMessage(messages.bands)}</InputLabel>
          <Select
            label={intl.formatMessage(messages.bands)}
            value={bands}
            onChange={(e) => {
              setBands(e.target.value as keyof typeof BAND_SETS);
              setPage(0);
            }}
          >
            <MenuItem value="green">{intl.formatMessage(messages.bandsGreen)}</MenuItem>
            <MenuItem value="greenAmber">{intl.formatMessage(messages.bandsGreenAmber)}</MenuItem>
            <MenuItem value="all">{intl.formatMessage(messages.bandsAll)}</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>{intl.formatMessage(messages.rank)}</InputLabel>
          <Select
            label={intl.formatMessage(messages.rank)}
            value={maxRank}
            onChange={(e) => {
              const value = e.target.value as number | '';
              setMaxRank(value === '' ? '' : Number(value));
              setPage(0);
            }}
          >
            <MenuItem value="">{intl.formatMessage(messages.rankAny)}</MenuItem>
            {[1, 3, 5, 10].map((n) => (
              <MenuItem key={n} value={n}>
                {intl.formatMessage(messages.rankTop, { n })}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <BranchFilter minWidth={220} />
        <OnlyRemindable value={onlyRemindable} onChange={(v) => (setOnlyRemindable(v), setPage(0))} />
      </Stack>
      <ReminderTable
        audience={FamilyReminderAudience.RETURNING}
        head={[messages.gr, messages.name, messages.lastClass, messages.branch, messages.result, messages.rank]}
        rows={rows}
        count={data?.count ?? 0}
        canSendTemplate={data?.canSend}
        loading={query.isLoading}
        error={query.isError ? extractNetworkError(query.error) : null}
        page={page}
        pageSize={pageSize}
        onPage={setPage}
        onPageSize={(n) => (setPageSize(n), setPage(0))}
        onSent={() => void query.refetch()}
      />
    </Stack>
  );
}

function WebsiteList() {
  const intl = useIntl();
  const { isAuthenticated } = useAuthenticatedApi();
  const [stage, setStage] = useState<FamilyReminderStage | ''>('');
  const [idleHours, setIdleHours] = useState(24);
  const [onlyRemindable, setOnlyRemindable] = useState(false);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(50);

  const query = useFamilyRemindersControllerFindAll(
    { stage: stage || undefined, idleHours, onlyRemindable, skip: page * pageSize, take: pageSize },
    { query: { enabled: isAuthenticated } },
  );
  const data = query.data;

  const rows: Row[] = (data?.data ?? []).map((c) => ({
    key: c.phone,
    phone: c.phone,
    remindersSent: c.remindersSent,
    lastRemindedAt: c.lastRemindedAt,
    block: c.block,
    nextReminderAt: c.nextReminderAt,
    cells: [
      intl.formatMessage(messages[`stage${c.stage}` as 'stageSIGNED_IN']),
      showDate(c.lastSeenAt),
      String(c.studentsOnRecord),
    ],
  }));

  return (
    <Stack spacing={2}>
      <Typography variant="body2">{intl.formatMessage(messages.websiteHelp)}</Typography>
      <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap alignItems="center">
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>{intl.formatMessage(messages.stage)}</InputLabel>
          <Select
            label={intl.formatMessage(messages.stage)}
            value={stage}
            onChange={(e) => {
              setStage(e.target.value as FamilyReminderStage | '');
              setPage(0);
            }}
          >
            <MenuItem value="">{intl.formatMessage(messages.stageAll)}</MenuItem>
            <MenuItem value={FamilyReminderStage.SIGNED_IN}>{intl.formatMessage(messages.stageSIGNED_IN)}</MenuItem>
            <MenuItem value={FamilyReminderStage.CODE_REQUESTED}>
              {intl.formatMessage(messages.stageCODE_REQUESTED)}
            </MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>{intl.formatMessage(messages.idle)}</InputLabel>
          <Select
            label={intl.formatMessage(messages.idle)}
            value={idleHours}
            onChange={(e) => {
              setIdleHours(Number(e.target.value));
              setPage(0);
            }}
          >
            {[6, 24, 48, 72].map((n) => (
              <MenuItem key={n} value={n}>
                {intl.formatMessage(messages.idleHours, { n })}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <OnlyRemindable value={onlyRemindable} onChange={(v) => (setOnlyRemindable(v), setPage(0))} />
      </Stack>
      <ReminderTable
        audience={FamilyReminderAudience.WEBSITE}
        idleHours={idleHours}
        head={[messages.stage, messages.lastSeen, messages.studentsOnRecord]}
        rows={rows}
        count={data?.count ?? 0}
        canSendTemplate={data?.canSend}
        loading={query.isLoading}
        error={query.isError ? extractNetworkError(query.error) : null}
        page={page}
        pageSize={pageSize}
        onPage={setPage}
        onPageSize={(n) => (setPageSize(n), setPage(0))}
        onSent={() => void query.refetch()}
      />
    </Stack>
  );
}

function OnlyRemindable({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const intl = useIntl();
  return (
    <FormControlLabel
      control={<Switch checked={value} onChange={(e) => onChange(e.target.checked)} />}
      label={intl.formatMessage(messages.onlyRemindable)}
    />
  );
}

/** The list with a checkbox per family, the reminder status, and the send button. */
function ReminderTable({
  audience,
  idleHours,
  head,
  rows,
  count,
  canSendTemplate,
  loading,
  error,
  page,
  pageSize,
  onPage,
  onPageSize,
  onSent,
}: {
  audience: FamilyReminderAudience;
  idleHours?: number;
  head: Array<(typeof messages)[keyof typeof messages]>;
  rows: Row[];
  count: number;
  canSendTemplate?: boolean;
  loading: boolean;
  error: string | null;
  page: number;
  pageSize: number;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
  onSent: () => void;
}) {
  const intl = useIntl();
  const { canSend: allowed } = useRemindersAccess();
  const canSend = allowed && canSendTemplate === true;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<FamilyReminderSendResult | null>(null);
  const send = useFamilyRemindersControllerSend();

  // A new list (filters, page, tab) starts with nothing ticked.
  const keys = rows.map((r) => r.key).join(',');
  useEffect(() => setSelected(new Set()), [keys]);

  const sendable = useMemo(() => rows.filter((r) => r.phone && !r.block).map((r) => r.phone!), [rows]);
  const allOnPage = sendable.length > 0 && sendable.every((p) => selected.has(p));
  const toggle = (phone: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(phone)) next.delete(phone);
      else next.add(phone);
      return next;
    });

  const status = (r: Row): ReactNode => {
    if (!r.phone) return intl.formatMessage(messages.noMobile);
    if (!r.block)
      return <Chip size="small" color="success" variant="outlined" label={intl.formatMessage(messages.canSend)} />;
    if (r.block === FamilyReminderBlock.TOO_SOON)
      return intl.formatMessage(messages.TOO_SOON, { date: showDate(r.nextReminderAt) });
    return intl.formatMessage(messages[r.block]);
  };

  const doSend = () => {
    setConfirming(false);
    send.mutate(
      { data: { audience, phones: [...selected], ...(idleHours ? { idleHours } : {}) } },
      {
        onSuccess: (res) => {
          setResult(res.data);
          setSelected(new Set());
          onSent();
        },
      },
    );
  };

  const skipped = result ? Object.values(result.skipped).reduce((a, b) => a + b, 0) : 0;

  return (
    <Stack spacing={2}>
      {canSendTemplate === false && <Alert severity="warning">{intl.formatMessage(messages.noTemplate)}</Alert>}
      {canSendTemplate && !allowed && <Alert severity="info">{intl.formatMessage(messages.readOnly)}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}
      {send.isError && <Alert severity="error">{extractNetworkError(send.error)}</Alert>}
      {result && (
        <Alert severity={result.failed ? 'warning' : 'success'} onClose={() => setResult(null)}>
          {intl.formatMessage(messages.sentResult, { sent: result.sent, failed: result.failed, skipped })}
        </Alert>
      )}
      {canSend && (
        <Box>
          <Button
            variant="contained"
            disabled={selected.size === 0 || send.isPending}
            onClick={() => setConfirming(true)}
          >
            {intl.formatMessage(messages.send, { n: selected.size })}
          </Button>
        </Box>
      )}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {canSend && (
                <TableCell padding="checkbox">
                  <Tooltip title={intl.formatMessage(messages.selectPage)}>
                    <Checkbox
                      checked={allOnPage}
                      indeterminate={!allOnPage && sendable.some((p) => selected.has(p))}
                      disabled={sendable.length === 0}
                      onChange={() =>
                        setSelected((s) => {
                          const next = new Set(s);
                          for (const p of sendable) {
                            if (allOnPage) next.delete(p);
                            else next.add(p);
                          }
                          return next;
                        })
                      }
                    />
                  </Tooltip>
                </TableCell>
              )}
              {head.map((m) => (
                <TableCell key={m.id}>{intl.formatMessage(m)}</TableCell>
              ))}
              <TableCell>{intl.formatMessage(messages.phone)}</TableCell>
              <TableCell>{intl.formatMessage(messages.reminders)}</TableCell>
              <TableCell>{intl.formatMessage(messages.status)}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => {
              const can = !!r.phone && !r.block;
              return (
                <TableRow key={r.key} hover>
                  {canSend && (
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={!!r.phone && selected.has(r.phone)}
                        disabled={!can}
                        onChange={() => r.phone && toggle(r.phone)}
                      />
                    </TableCell>
                  )}
                  {r.cells.map((cell, i) => (
                    <TableCell key={i}>{cell}</TableCell>
                  ))}
                  <TableCell dir="ltr">{showPhone(r.phone)}</TableCell>
                  <TableCell>
                    {r.remindersSent > 0 ? `${r.remindersSent} · ${showDate(r.lastRemindedAt)}` : '—'}
                  </TableCell>
                  <TableCell>{status(r)}</TableCell>
                </TableRow>
              );
            })}
            {!loading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={head.length + 4}>
                  <Typography variant="body2" color="text.secondary">
                    {intl.formatMessage(messages.empty)}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={count}
        page={page}
        rowsPerPage={pageSize}
        rowsPerPageOptions={[25, 50, 100]}
        onPageChange={(_, p) => onPage(p)}
        onRowsPerPageChange={(e) => onPageSize(Number(e.target.value))}
      />
      <Dialog open={confirming} onClose={() => setConfirming(false)}>
        <DialogTitle>{intl.formatMessage(messages.confirmTitle)}</DialogTitle>
        <DialogContent>
          <Typography>{intl.formatMessage(messages.confirmBody, { n: selected.size })}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)}>{intl.formatMessage(messages.cancel)}</Button>
          <Button variant="contained" onClick={doSend}>
            {intl.formatMessage(messages.confirm)}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
