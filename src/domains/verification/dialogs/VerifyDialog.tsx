'use client';

import { useEffect, useRef, useState } from 'react';

import { useQueryClient } from '@tanstack/react-query';
import { useIntl } from 'react-intl';

import { Close as CloseIcon } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { AssetViewer } from '@/components/Asset';

import { KEYS } from '@/providers/constants/key';
import {
  useAdmissionVerificationControllerCheck,
  useAdmissionVerificationControllerUnclear,
  useAdmissionVerificationControllerVerify,
} from '@/providers/service/admission-verification/admission-verification';
import {
  AdmissionVerification,
  CheckAdmissionVerificationResponseDto,
  VerificationClassLevel,
} from '@/providers/service/app.schemas';

import { FormattedMessage, useFormattedMessage } from '@/theme/FormattedMessage';

import { extractNetworkError } from '@/utils/extractNetworkError';

import { DobInput } from '../components/DobInput';
import messages from '../messages';
import { DobParts, DobProblem, differingParts, errorCode, parseDob, showDay } from '../rules';

const PROBLEM_MESSAGE: Record<DobProblem, (typeof messages)[keyof typeof messages]> = {
  incomplete: messages.problemIncomplete,
  notADate: messages.problemNotADate,
  future: messages.problemFuture,
  tooOld: messages.problemTooOld,
};

interface VerifyDialogProps {
  /** The rows to walk through, in order. Kept as they were when the dialog opened. */
  rows: AdmissionVerification[];
  startAt: number;
  open: boolean;
  onClose: () => void;
}

type Phase = 'confirm' | 'type' | 'mismatch' | 'unclear' | 'done';
type Flash = { tone: 'success' | 'info'; text: string } | null;

const EMPTY: DobParts = { day: '', month: '', year: '' };
const UNCLEAR_REASONS = ['unclearBlurred', 'unclearNoDob', 'unclearWrongDoc', 'unclearOtherChild'] as const;

/**
 * One application at a time: the document large on one side, the birth date from the form on the
 * other. Staff confirm it matches, or type the date from the document; a different date shows both
 * dates and what a correction would do.
 */
export function VerifyDialog({ rows: initialRows, startAt, open, onClose }: VerifyDialogProps) {
  const intl = useIntl();
  const queryClient = useQueryClient();
  const [rows, setRows] = useState(initialRows);
  const [index, setIndex] = useState(startAt);
  const [parts, setParts] = useState<DobParts>(EMPTY);
  const [problem, setProblem] = useState<DobProblem | null>(null);
  const [phase, setPhase] = useState<Phase>('confirm');
  const [result, setResult] = useState<{ typed: string; check: CheckAdmissionVerificationResponseDto } | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [flash, setFlash] = useState<Flash>(null);
  const dayRef = useRef<HTMLInputElement>(null);
  const matchesRef = useRef<HTMLButtonElement>(null);

  const check = useAdmissionVerificationControllerCheck();
  const verify = useAdmissionVerificationControllerVerify();
  const unclear = useAdmissionVerificationControllerUnclear();
  const busy = check.isPending || verify.isPending || unclear.isPending;
  const noteLabel = useFormattedMessage(messages.unclearNote);

  useEffect(() => {
    if (!open) return;
    setRows(initialRows);
    setIndex(startAt);
    reset();
    setFlash(null);
    // Only when the dialog opens: the rows stay as they were while staff work through them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const row = rows[index];
  const name = row?.student.name ?? '';

  function reset(next: 'confirm' | 'type' = 'confirm') {
    setParts(EMPTY);
    setProblem(null);
    setPhase(next);
    setResult(null);
    setNote('');
    setError('');
    requestAnimationFrame(() => (next === 'type' ? dayRef : matchesRef).current?.focus());
  }

  const advance = (next: Flash) => {
    setFlash(next);
    if (index + 1 >= rows.length) {
      setPhase('done');
      return;
    }
    setIndex(index + 1);
    reset();
  };

  const handleClose = () => {
    void queryClient.invalidateQueries({
      predicate: (q) => typeof q.queryKey[0] === 'string' && q.queryKey[0].startsWith('/admission-verification'),
    });
    void queryClient.invalidateQueries({ queryKey: [KEYS.ADMISSION_LISTING] });
    onClose();
  };

  const onFailure = (e: unknown) => {
    const code = errorCode(e);
    if (code === 'ALREADY_DECIDED') {
      advance({ tone: 'info', text: intl.formatMessage(messages.alreadyDecided) });
    } else if (code === 'FINALIZED_CLASS_CHANGE') {
      setError(intl.formatMessage(messages.finalizedClassChange));
    } else {
      setError(extractNetworkError(e) || String(e));
    }
  };

  const onCheck = async () => {
    if (!row || busy) return;
    setError('');
    const parsed = parseDob(parts);
    if ('problem' in parsed) {
      setProblem(parsed.problem);
      return;
    }
    setProblem(null);
    try {
      const res = await check.mutateAsync({ admissionId: row.admissionId, data: { dateOfBirth: parsed.value } });
      if (!res.matches) {
        setResult({ typed: parsed.value, check: res });
        setPhase('mismatch');
        return;
      }
      await verify.mutateAsync({ admissionId: row.admissionId, data: { dateOfBirth: parsed.value } });
      advance({ tone: 'success', text: intl.formatMessage(messages.verified, { name }) });
    } catch (e) {
      onFailure(e);
    }
  };

  /** The date on the form is the one on the document. */
  const onMatches = async () => {
    if (!row || busy) return;
    setError('');
    try {
      await verify.mutateAsync({ admissionId: row.admissionId, data: { dateOfBirth: row.student.dateOfBirth } });
      advance({ tone: 'success', text: intl.formatMessage(messages.verified, { name }) });
    } catch (e) {
      onFailure(e);
    }
  };

  const onCorrect = async () => {
    if (!row || !result || busy) return;
    setError('');
    try {
      const res = await verify.mutateAsync({
        admissionId: row.admissionId,
        data: { dateOfBirth: result.typed, correctDateOfBirth: true },
      });
      const text = res.classChanged
        ? intl.formatMessage(messages.correctedMoved, { name, className: res.data.classLevel.name })
        : intl.formatMessage(messages.corrected, { name });
      advance({ tone: 'success', text });
    } catch (e) {
      onFailure(e);
    }
  };

  const onUnclear = async () => {
    if (!row || busy || note.trim().length < 3) return;
    setError('');
    try {
      await unclear.mutateAsync({ admissionId: row.admissionId, data: { note: note.trim() } });
      advance({ tone: 'info', text: intl.formatMessage(messages.sentToManual, { name }) });
    } catch (e) {
      onFailure(e);
    }
  };

  const groupName = (c: VerificationClassLevel) => intl.formatMessage(messages[`group${c.group}`]);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="lg"
      slotProps={{ paper: { sx: { minHeight: '80vh' } } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ flex: 1 }}>
          <FormattedMessage {...messages.title} />
        </Box>
        {phase !== 'done' && rows.length > 0 && (
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage {...messages.progress} values={{ at: String(index + 1), total: String(rows.length) }} />
          </Typography>
        )}
        <IconButton onClick={handleClose} size="small" aria-label={intl.formatMessage(messages.close)}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {flash && (
          <Alert severity={flash.tone} sx={{ mb: 2 }} onClose={() => setFlash(null)}>
            {flash.text}
          </Alert>
        )}

        {phase === 'done' || !row ? (
          <Stack alignItems="center" spacing={2} sx={{ py: 6 }}>
            <Typography>
              <FormattedMessage {...messages.done} />
            </Typography>
            <Button variant="contained" onClick={handleClose}>
              <FormattedMessage {...messages.close} />
            </Button>
          </Stack>
        ) : (
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
            {/* The document */}
            <Box sx={{ flex: 1.4, minWidth: 0 }}>
              {row.student.identityProofAssetId ? (
                <Box
                  sx={{
                    bgcolor: 'grey.100',
                    borderRadius: 2,
                    p: 1,
                    display: 'flex',
                    justifyContent: 'center',
                    minHeight: 420,
                  }}
                >
                  <AssetViewer
                    key={row.student.identityProofAssetId}
                    assetId={row.student.identityProofAssetId}
                    width={640}
                    height={480}
                    style={{ objectFit: 'contain', maxWidth: '100%', height: 'auto', maxHeight: '60vh' }}
                    zoomable
                  />
                </Box>
              ) : (
                <Alert severity="warning" variant="outlined">
                  <FormattedMessage {...messages.noDocument} />
                </Alert>
              )}
              <Typography variant="caption" color="text.secondary">
                <FormattedMessage {...messages.zoomHint} />
              </Typography>
            </Box>

            {/* The student and the check */}
            <Stack spacing={2} sx={{ flex: 1, minWidth: 300 }}>
              <Box>
                <Typography variant="h6" sx={{ lineHeight: 1.3 }}>
                  {row.student.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <FormattedMessage {...messages.fatherName} />: {row.student.fatherName}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
                  <Chip size="small" label={<span dir="ltr">{row.student.grNumber}</span>} />
                  <Chip size="small" variant="outlined" label={`${row.branch.name} · ${row.classLevel.name}`} />
                  {row.verificationNote && <Chip size="small" color="warning" label={row.verificationNote} />}
                </Stack>
              </Box>

              {phase === 'confirm' && (
                <Stack spacing={1.5}>
                  <Box>
                    <Typography variant="subtitle2">
                      <FormattedMessage {...messages.dobOnForm} />
                    </Typography>
                    <Typography variant="h4" dir="ltr" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                      {showDay(row.student.dateOfBirth)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <FormattedMessage {...messages.compareHint} />
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Button
                      ref={matchesRef}
                      variant="contained"
                      onClick={() => void onMatches()}
                      disabled={busy}
                      autoFocus
                    >
                      <FormattedMessage {...messages.matches} />
                    </Button>
                    <Button variant="outlined" onClick={() => reset('type')} disabled={busy}>
                      <FormattedMessage {...messages.doesNotMatch} />
                    </Button>
                    <Button onClick={() => advance(null)} disabled={busy}>
                      <FormattedMessage {...messages.skip} />
                    </Button>
                    <Box sx={{ flex: 1 }} />
                    <Button color="warning" onClick={() => setPhase('unclear')} disabled={busy}>
                      <FormattedMessage {...messages.unclear} />
                    </Button>
                  </Stack>
                </Stack>
              )}

              {phase === 'type' && (
                <Stack spacing={1.5}>
                  <Typography variant="subtitle2">
                    <FormattedMessage {...messages.dobOnDocument} />
                  </Typography>
                  <DobInput
                    value={parts}
                    onChange={(v) => {
                      setParts(v);
                      setProblem(null);
                    }}
                    onSubmit={() => void onCheck()}
                    error={!!problem}
                    disabled={busy}
                    dayRef={dayRef}
                  />
                  {problem && (
                    <Typography variant="body2" color="error" role="alert">
                      <FormattedMessage {...PROBLEM_MESSAGE[problem]} />
                    </Typography>
                  )}
                  <Stack direction="row" spacing={1}>
                    <Button variant="contained" onClick={() => void onCheck()} disabled={busy}>
                      <FormattedMessage {...messages.check} />
                    </Button>
                    <Button onClick={() => reset()} disabled={busy}>
                      <FormattedMessage {...messages.back} />
                    </Button>
                  </Stack>
                </Stack>
              )}

              {phase === 'mismatch' && result && (
                <Mismatch
                  typed={result.typed}
                  check={result.check}
                  groupName={groupName}
                  busy={busy}
                  onCorrect={() => void onCorrect()}
                  onRetype={() => reset('type')}
                />
              )}

              {phase === 'unclear' && (
                <Stack spacing={1.5}>
                  <Typography variant="subtitle2">
                    <FormattedMessage {...messages.unclearTitle} />
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {UNCLEAR_REASONS.map((key) => {
                      const text = intl.formatMessage(messages[key]);
                      return (
                        <Chip
                          key={key}
                          label={text}
                          color={note === text ? 'warning' : 'default'}
                          onClick={() => setNote(text)}
                        />
                      );
                    })}
                  </Stack>
                  <TextField
                    label={noteLabel}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    multiline
                    minRows={2}
                    slotProps={{ htmlInput: { maxLength: 300 } }}
                  />
                  <Stack direction="row" spacing={1}>
                    <Button
                      variant="contained"
                      color="warning"
                      onClick={() => void onUnclear()}
                      disabled={busy || note.trim().length < 3}
                    >
                      <FormattedMessage {...messages.sendToManual} />
                    </Button>
                    <Button onClick={() => reset()} disabled={busy}>
                      <FormattedMessage {...messages.cancel} />
                    </Button>
                  </Stack>
                </Stack>
              )}

              {error && <Alert severity="error">{error}</Alert>}
            </Stack>
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** A date as DD/MM/YYYY, with the parts that differ from the other date marked. */
function DateLine({ value, diff }: { value: string; diff: ReturnType<typeof differingParts> }) {
  const [d, m, y] = showDay(value).split('/');
  const part = (text: string, changed: boolean) => (
    <Box component="span" sx={changed ? { bgcolor: 'warning.light', borderRadius: 0.5, px: 0.25 } : undefined}>
      {text}
    </Box>
  );
  return (
    <Typography variant="h6" dir="ltr" component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>
      {part(d, diff.day)}/{part(m, diff.month)}/{part(y, diff.year)}
    </Typography>
  );
}

function Mismatch(props: {
  typed: string;
  check: CheckAdmissionVerificationResponseDto;
  groupName: (c: VerificationClassLevel) => string;
  busy: boolean;
  onCorrect: () => void;
  onRetype: () => void;
}) {
  const { typed, check, groupName } = props;
  const record = check.recordDateOfBirth ?? '';
  const diff = differingParts(record, typed);
  const after = check.classAfter;

  return (
    <Stack spacing={1.5}>
      <Alert severity="warning" icon={false}>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          <FormattedMessage {...messages.mismatchTitle} />
        </Typography>
        <Stack direction="row" spacing={4}>
          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              <FormattedMessage {...messages.onRecord} />
            </Typography>
            <DateLine value={record} diff={diff} />
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              <FormattedMessage {...messages.youTyped} />
            </Typography>
            <DateLine value={typed} diff={diff} />
          </Box>
        </Stack>
      </Alert>

      <Box>
        {after ? (
          <>
            <Typography variant="body2">
              <FormattedMessage {...messages.classMoves} values={{ from: check.classNow.name, to: after.name }} />
            </Typography>
            {after.group !== check.classNow.group && (
              <Typography variant="body2" color="warning.dark" sx={{ fontWeight: 600 }}>
                <FormattedMessage
                  {...messages.groupMoves}
                  values={{ from: groupName(check.classNow), to: groupName(after) }}
                />
              </Typography>
            )}
            {check.leavesSection && (
              <Typography variant="body2" color="text.secondary">
                <FormattedMessage {...messages.leavesSection} />
              </Typography>
            )}
          </>
        ) : (
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage
              {...(check.classOverridden ? messages.classOverridden : messages.classStays)}
              values={{ name: check.classNow.name }}
            />
          </Typography>
        )}
      </Box>

      <Stack direction="row" spacing={1}>
        <Button variant="contained" onClick={props.onCorrect} disabled={props.busy}>
          <FormattedMessage {...messages.correctAndVerify} />
        </Button>
        <Button onClick={props.onRetype} disabled={props.busy}>
          <FormattedMessage {...messages.retype} />
        </Button>
      </Stack>
    </Stack>
  );
}
