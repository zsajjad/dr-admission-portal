'use client';

import { useMemo, useState } from 'react';

import Link from 'next/link';

import { PlayArrow as StartIcon } from '@mui/icons-material';
import { Alert, Box, Button, Chip, MenuItem, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { GridColDef, GridPaginationModel } from '@mui/x-data-grid';

import { cardStyle, formatDate } from '@/domains/students/utils';

import { DataTable } from '@/components/DataTable';
import { PageHeading } from '@/components/PageHeading';

import { useAdmissionVerificationControllerFindAll } from '@/providers/service/admission-verification/admission-verification';
import { AdmissionVerification, VerificationQueueTab } from '@/providers/service/app.schemas';
import { useBranchControllerFindAll } from '@/providers/service/branch/branch';

import { FormattedMessage, useFormattedMessage } from '@/theme/FormattedMessage';

import { useDebouncedValue } from '@/hooks/useDebouncedValue';

import { routes } from '@/router/routes';

import { extractNetworkError } from '@/utils/extractNetworkError';

import { VerifyDialog } from '../dialogs/VerifyDialog';
import messages from '../messages';
import { showDay } from '../rules';

const TABS = [VerificationQueueTab.TO_VERIFY, VerificationQueueTab.MANUAL, VerificationQueueTab.NO_DOCUMENT];

/**
 * Applications whose birth date hasn't been checked against the uploaded document. Staff open the
 * queue and work through it one at a time in the verify dialog; families with no document are listed
 * apart, to chase.
 */
export function VerificationView() {
  const [tab, setTab] = useState<VerificationQueueTab>(VerificationQueueTab.TO_VERIFY);
  const [branchId, setBranchId] = useState('');
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search, 400);
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [startAt, setStartAt] = useState<number | null>(null);

  const { data: branches } = useBranchControllerFindAll({ take: 100 });
  const { data, isLoading, isError, error } = useAdmissionVerificationControllerFindAll({
    tab,
    branchId: branchId || undefined,
    search: debounced.trim() || undefined,
    skip: pagination.page * pagination.pageSize,
    take: pagination.pageSize,
  });
  const rows = useMemo(() => data?.data ?? [], [data]);
  const canVerify = tab !== VerificationQueueTab.NO_DOCUMENT;

  const resetPage = () => setPagination((p) => ({ ...p, page: 0 }));

  const text = {
    applied: useFormattedMessage(messages.colApplied),
    student: useFormattedMessage(messages.colStudent),
    gr: useFormattedMessage(messages.colGr),
    cls: useFormattedMessage(messages.colClass),
    note: useFormattedMessage(messages.colNote),
    branch: useFormattedMessage(messages.branch),
    search: useFormattedMessage(messages.search),
    noRows: useFormattedMessage(messages.noRows),
    loadFailed: useFormattedMessage(messages.loadFailed),
    dob: useFormattedMessage(messages.colDob),
  };

  const columns: GridColDef<AdmissionVerification>[] = useMemo(
    () => [
      {
        field: 'createdAt',
        headerName: text.applied,
        width: 130,
        sortable: false,
        valueGetter: (_, row) => formatDate(row.createdAt),
      },
      {
        field: 'student',
        headerName: text.student,
        flex: 1.4,
        minWidth: 220,
        sortable: false,
        renderCell: ({ row }) => (
          <Box sx={{ lineHeight: 1.3, py: 0.75 }}>
            <Typography variant="body2">{row.student.name}</Typography>
            <Typography variant="caption" color="text.secondary">
              {row.student.fatherName}
            </Typography>
          </Box>
        ),
      },
      {
        field: 'gr',
        headerName: text.gr,
        width: 180,
        sortable: false,
        renderCell: ({ row }) => <span dir="ltr">{row.student.grNumber}</span>,
      },
      {
        field: 'dateOfBirth',
        headerName: text.dob,
        width: 130,
        sortable: false,
        renderCell: ({ row }) => <span dir="ltr">{showDay(row.student.dateOfBirth)}</span>,
      },
      {
        field: 'classLevel',
        headerName: text.cls,
        flex: 1,
        minWidth: 180,
        sortable: false,
        renderCell: ({ row }) => (
          <Stack direction="row" spacing={1} alignItems="center" sx={{ height: '100%' }}>
            <span>
              {row.branch.name} · {row.classLevel.name}
            </span>
            {row.isFeePaid && (
              <Chip
                size="small"
                color="success"
                variant="outlined"
                label={<FormattedMessage {...messages.feePaid} />}
              />
            )}
          </Stack>
        ),
      },
      ...(tab === VerificationQueueTab.MANUAL
        ? [
            {
              field: 'verificationNote',
              headerName: text.note,
              flex: 1,
              minWidth: 180,
              sortable: false,
              valueGetter: (_: unknown, row: AdmissionVerification) => row.verificationNote ?? '',
            } satisfies GridColDef<AdmissionVerification>,
          ]
        : []),
      ...(tab === VerificationQueueTab.NO_DOCUMENT
        ? [
            {
              field: 'open',
              headerName: '',
              width: 140,
              sortable: false,
              renderCell: ({ row }: { row: AdmissionVerification }) => (
                <Link href={routes.students.profile(row.student.id)}>
                  <FormattedMessage {...messages.openStudent} />
                </Link>
              ),
            } satisfies GridColDef<AdmissionVerification>,
          ]
        : []),
    ],
    [text.applied, text.student, text.gr, text.dob, text.cls, text.note, tab],
  );

  return (
    <Stack>
      <PageHeading heading={messages.title} />

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        <FormattedMessage {...messages.intro} />
      </Typography>

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ md: 'center' }}
        sx={{ ...cardStyle, bgcolor: 'background.paper', px: 2, py: 1, mb: 2 }}
      >
        <Tabs
          value={tab}
          onChange={(_, v) => {
            setTab(v);
            resetPage();
          }}
          variant="scrollable"
        >
          {TABS.map((t) => (
            <Tab
              key={t}
              value={t}
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <FormattedMessage {...messages[`tab${t}`]} />
                  {data?.tabCounts && <Chip size="small" label={data.tabCounts[t]} />}
                </Stack>
              }
            />
          ))}
        </Tabs>
        <Box sx={{ flex: 1 }} />
        <TextField
          select
          size="small"
          sx={{ minWidth: 180 }}
          label={text.branch}
          value={branchId}
          onChange={(e) => {
            setBranchId(e.target.value);
            resetPage();
          }}
        >
          <MenuItem value="">
            <FormattedMessage {...messages.allBranches} />
          </MenuItem>
          {(branches?.data ?? []).map((b) => (
            <MenuItem key={b.id} value={b.id}>
              {b.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          type="search"
          sx={{ minWidth: 240 }}
          label={text.search}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            resetPage();
          }}
          autoComplete="off"
        />
        {canVerify && (
          <Button variant="contained" startIcon={<StartIcon />} disabled={!rows.length} onClick={() => setStartAt(0)}>
            <FormattedMessage {...messages.start} />
          </Button>
        )}
      </Stack>

      {tab !== VerificationQueueTab.TO_VERIFY && (
        <Alert severity="info" variant="outlined" sx={{ mb: 2 }}>
          <FormattedMessage
            {...(tab === VerificationQueueTab.MANUAL ? messages.manualHint : messages.noDocumentHint)}
          />
        </Alert>
      )}

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {extractNetworkError(error)}
        </Alert>
      )}

      <DataTable<AdmissionVerification>
        columns={columns}
        rows={rows}
        getRowId={(row) => row.admissionId}
        isLoading={isLoading}
        rowCount={data?.count ?? 0}
        paginationMode="server"
        paginationModel={pagination}
        onPaginationModelChange={setPagination}
        pageSizeOptions={[25, 50, 100]}
        onRowClick={(params, event) => {
          if (!canVerify || (event.target as HTMLElement).closest('a')) return;
          setStartAt(rows.findIndex((r) => r.admissionId === (params.row as AdmissionVerification).admissionId));
        }}
        getRowHeight={() => 'auto'}
        noDataFound={isError ? text.loadFailed : text.noRows}
        disableColumnFilter
      />

      <VerifyDialog rows={rows} startAt={startAt ?? 0} open={startAt !== null} onClose={() => setStartAt(null)} />
    </Stack>
  );
}
