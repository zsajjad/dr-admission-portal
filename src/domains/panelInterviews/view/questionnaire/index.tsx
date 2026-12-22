'use client';

import { useCallback, useState } from 'react';

import { useIntl } from 'react-intl';

import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Skeleton,
  Stack,
  Switch,
  Tooltip,
  Typography,
} from '@mui/material';

import { RequirePermission } from '@/components/RequirePermission';

import {
  type PanelSetup,
  type PanelSetupCall,
  type PanelSetupCompetency,
  type PanelSetupError,
  type PanelSetupQuestion,
  usePanelSetup,
  usePanelSetupChange,
} from '@/providers/service/panelInterview/panelSetup';

import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi';

import { useSnackbarContext } from '@/contexts/SnackbarContext';

import { extractNetworkError } from '@/utils/extractNetworkError';

import { KioskPreview } from '../../components/KioskPreview';
import { LoadError } from '../../components/LoadError';
import { PANEL_MANAGE } from '../../permissions';

import { CompetencyDialog } from './CompetencyDialog';
import { ConfirmDialog, ConfirmState } from './ConfirmDialog';
import messages from './messages';
import { QuestionDialog } from './QuestionDialog';
import { SettingsCard } from './SettingsCard';
import { SortableList } from './SortableList';

const KIND_LABEL = { CHOOSE: messages.kindCHOOSE, RANK: messages.kindRANK, ABOUT: messages.kindABOUT } as const;

/**
 * The questionnaire editor (permission panel.manage): settings, the questions in order with a kiosk preview, and the
 * competencies panels rate. Once a student has answered, only text edits are allowed on questions; the server
 * enforces it and the page says so.
 */
export function PanelQuestionnaireView() {
  return (
    <RequirePermission anyOf={[PANEL_MANAGE]}>
      <QuestionnaireEditor />
    </RequirePermission>
  );
}

function QuestionnaireEditor() {
  const intl = useIntl();
  const { isAuthenticated } = useAuthenticatedApi();
  const query = usePanelSetup({ enabled: isAuthenticated });
  const mutation = usePanelSetupChange();
  const { show } = useSnackbarContext();

  const [editing, setEditing] = useState<PanelSetupQuestion | 'new' | null>(null);
  const [editingCompetency, setEditingCompetency] = useState<PanelSetupCompetency | 'new' | null>(null);
  const [previewAt, setPreviewAt] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);

  /** A change from a form: the form shows a refusal itself */
  const change = useCallback(
    async (call: PanelSetupCall) => {
      const res = await mutation.mutateAsync(call);
      show({ message: res.message || intl.formatMessage(messages.saved), type: 'success' });
      return res;
    },
    [mutation, show, intl],
  );
  /** A change from the lists: a refusal shows in the snackbar */
  const act = (call: PanelSetupCall) =>
    change(call).catch((e: PanelSetupError) =>
      show({ message: intl.formatMessage(messages.saveError, { error: extractNetworkError(e) }), type: 'error' }),
    );

  if (query.isPending && !query.isError) return <EditorSkeleton />;
  const setup: PanelSetup | undefined = query.data;
  if (!setup) return <LoadError error={query.error} onRetry={() => void query.refetch()} />;

  const { lock } = setup;
  const busy = mutation.isPending;
  const activeQuestions = setup.questions.filter((q) => q.isActive);
  const lockedReason = lock.locked ? intl.formatMessage(messages.reorderLocked) : undefined;

  const askDeactivateCompetency = (c: PanelSetupCompetency, go: () => void) =>
    setConfirm({
      title: intl.formatMessage(messages.confirmDeactivateCompetencyTitle, { name: c.name }),
      body: intl.formatMessage(messages.confirmDeactivateCompetencyBody, { n: c.ratings }),
      onConfirm: go,
    });

  const toggleCompetency = (c: PanelSetupCompetency, isActive: boolean) => {
    const go = () => void act({ kind: 'updateCompetency', id: c.id, data: { isActive } });
    if (!isActive && (lock.locked || c.ratings > 0)) askDeactivateCompetency(c, go);
    else go();
  };

  const toggleQuestion = (q: PanelSetupQuestion) => {
    const go = () => void act({ kind: 'questionActive', id: q.id, isActive: !q.isActive });
    if (!lock.locked) return go();
    setConfirm(
      q.isActive
        ? {
            title: intl.formatMessage(messages.confirmDeactivateQuestionTitle, { name: q.shortLabel }),
            body: intl.formatMessage(messages.confirmDeactivateQuestionBody, { n: lock.answered }),
            onConfirm: go,
          }
        : {
            title: intl.formatMessage(messages.confirmActivateQuestionTitle, { name: q.shortLabel }),
            body: intl.formatMessage(messages.confirmActivateQuestionBody),
            onConfirm: go,
          },
    );
  };

  const deleteQuestion = (q: PanelSetupQuestion) =>
    setConfirm({
      title: intl.formatMessage(messages.confirmDeleteTitle, { name: q.shortLabel }),
      body: intl.formatMessage(messages.confirmDeleteBody),
      danger: true,
      onConfirm: () => void act({ kind: 'deleteQuestion', id: q.id }),
    });

  return (
    <Stack spacing={2.5}>
      <Typography variant="body2" color="text.secondary">
        <bdi>{setup.sessionName}</bdi>
        {' · '}
        {intl.formatMessage(messages.intro)}
      </Typography>

      {lock.locked && (
        <Alert severity="warning" icon={<LockOutlinedIcon />} sx={{ borderRadius: 3 }}>
          <AlertTitle sx={{ mb: 0.25 }}>{intl.formatMessage(messages.locked, { n: lock.answered })}</AlertTitle>
          {intl.formatMessage(messages.lockedDetail)}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 3fr) minmax(0, 2fr)' } }}>
        {/* Questions */}
        <Card variant="outlined" sx={{ borderRadius: 3, alignSelf: 'start' }}>
          <CardContent>
            <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 2 }}>
              <Box>
                <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
                  {intl.formatMessage(messages.questionsTitle)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {intl.formatMessage(messages.questionsCount, {
                    active: activeQuestions.length,
                    inactive: setup.questions.length - activeQuestions.length,
                  })}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1}>
                <Button
                  variant="outlined"
                  size="small"
                  disabled={!activeQuestions.length}
                  onClick={() => setPreviewAt(0)}
                >
                  {intl.formatMessage(messages.preview)}
                </Button>
                <Tooltip title={lock.locked ? intl.formatMessage(messages.addQuestionLocked) : ''}>
                  <span>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<AddRoundedIcon />}
                      disabled={lock.locked || busy || !setup.questionnaire}
                      onClick={() => setEditing('new')}
                    >
                      {intl.formatMessage(messages.addQuestion)}
                    </Button>
                  </span>
                </Tooltip>
              </Stack>
            </Stack>

            {setup.questions.length === 0 ? (
              <Typography color="text.secondary">{intl.formatMessage(messages.noQuestions)}</Typography>
            ) : (
              <SortableList
                items={setup.questions}
                lockedReason={lockedReason}
                busy={busy}
                nameOf={(q) => q.shortLabel}
                isDimmed={(q) => !q.isActive}
                onReorder={(ids) => void act({ kind: 'orderQuestions', ids })}
              >
                {(q) => {
                  const place = activeQuestions.findIndex((x) => x.id === q.id);
                  return (
                    <QuestionRow
                      q={q}
                      place={place >= 0 ? place + 1 : null}
                      locked={lock.locked}
                      busy={busy}
                      onEdit={() => setEditing(q)}
                      onPreview={() => setPreviewAt(place)}
                      onToggle={() => toggleQuestion(q)}
                      onDelete={() => deleteQuestion(q)}
                    />
                  );
                }}
              </SortableList>
            )}
          </CardContent>
        </Card>

        <Stack spacing={2.5} sx={{ alignSelf: 'start' }}>
          <SettingsCard setup={setup} busy={busy} change={change} />

          {/* Competencies */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 0.5 }}>
                <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
                  {intl.formatMessage(messages.competenciesTitle)}
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AddRoundedIcon />}
                  disabled={busy || setup.competencies.length >= setup.limits.competenciesMax}
                  onClick={() => setEditingCompetency('new')}
                >
                  {intl.formatMessage(messages.addCompetency)}
                </Button>
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                {intl.formatMessage(messages.competenciesHelp)}
              </Typography>
              <SortableList
                items={setup.competencies}
                busy={busy}
                nameOf={(c) => c.name}
                isDimmed={(c) => !c.isActive}
                onReorder={(ids) => void act({ kind: 'orderCompetencies', ids })}
              >
                {(c) => (
                  <CompetencyRow
                    c={c}
                    busy={busy}
                    onEdit={() => setEditingCompetency(c)}
                    onToggle={(on) => toggleCompetency(c, on)}
                  />
                )}
              </SortableList>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      <QuestionDialog
        open={editing !== null}
        question={editing === 'new' ? null : editing}
        setup={setup}
        busy={busy}
        change={change}
        onClose={() => setEditing(null)}
      />
      <CompetencyDialog
        open={editingCompetency !== null}
        competency={editingCompetency === 'new' ? null : editingCompetency}
        setup={setup}
        busy={busy}
        change={change}
        onClose={() => setEditingCompetency(null)}
        confirmDeactivate={askDeactivateCompetency}
      />
      <PreviewDialog questions={activeQuestions} at={previewAt} onAt={setPreviewAt} />
      <ConfirmDialog state={confirm} onClose={() => setConfirm(null)} />
    </Stack>
  );
}

function QuestionRow({
  q,
  place,
  locked,
  busy,
  onEdit,
  onPreview,
  onToggle,
  onDelete,
}: {
  q: PanelSetupQuestion;
  /** Its number on the kiosk; null when inactive */
  place: number | null;
  locked: boolean;
  busy: boolean;
  onEdit: () => void;
  onPreview: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const intl = useIntl();
  return (
    <Stack spacing={0.75}>
      <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
        <Typography component="span" sx={{ fontWeight: 700, minWidth: 24 }} color="text.secondary">
          {place ?? '–'}
        </Typography>
        <Chip size="small" label={intl.formatMessage(KIND_LABEL[q.kind])} variant="outlined" />
        <Typography component="span" sx={{ fontWeight: 600 }}>
          {q.shortLabel}
        </Typography>
        <Typography component="span" variant="caption" color="text.secondary">
          {intl.formatMessage(messages.optionsCount, { n: q.options.length })}
        </Typography>
        {!q.isActive && <Chip size="small" color="default" label={intl.formatMessage(messages.inactive)} />}
      </Stack>
      <Typography lang="ur" dir="rtl" sx={{ fontSize: '1.05rem', lineHeight: 2 }}>
        {q.promptUr}
      </Typography>
      <Typography variant="body2" color="text.secondary" lang="en">
        {q.promptEn}
      </Typography>
      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
        <Button size="small" onClick={onEdit} disabled={busy}>
          {intl.formatMessage(messages.edit)}
        </Button>
        <Button size="small" onClick={onPreview} disabled={!q.isActive}>
          {intl.formatMessage(messages.preview)}
        </Button>
        <Button size="small" color="inherit" onClick={onToggle} disabled={busy}>
          {intl.formatMessage(q.isActive ? messages.deactivate : messages.activate)}
        </Button>
        <Tooltip title={locked ? intl.formatMessage(messages.deleteLocked) : ''}>
          <span>
            <Button size="small" color="error" onClick={onDelete} disabled={locked || busy}>
              {intl.formatMessage(messages.delete)}
            </Button>
          </span>
        </Tooltip>
      </Stack>
    </Stack>
  );
}

function CompetencyRow({
  c,
  busy,
  onEdit,
  onToggle,
}: {
  c: PanelSetupCompetency;
  busy: boolean;
  onEdit: () => void;
  onToggle: (on: boolean) => void;
}) {
  const intl = useIntl();
  return (
    <Stack spacing={0.5}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Stack direction="row" alignItems="baseline" spacing={1} sx={{ minWidth: 0 }} flexWrap="wrap" useFlexGap>
          <Typography component="span" sx={{ fontWeight: 600 }}>
            {c.name}
          </Typography>
          <Typography component="span" lang="ur" dir="rtl" sx={{ fontSize: '1rem' }}>
            {c.nameUr}
          </Typography>
        </Stack>
        <FormControlLabel
          sx={{ mr: 0 }}
          control={
            <Switch
              size="small"
              checked={c.isActive}
              disabled={busy}
              onChange={(e) => onToggle(e.target.checked)}
              slotProps={{ input: { 'aria-label': intl.formatMessage(messages.activeToggle, { name: c.name }) } }}
            />
          }
          label={
            <Typography variant="caption" color="text.secondary">
              {intl.formatMessage(c.isActive ? messages.active : messages.inactive)}
            </Typography>
          }
        />
      </Stack>
      <Typography variant="body2" color="text.secondary">
        <Box component="span" sx={{ fontWeight: 700 }}>
          1
        </Box>{' '}
        {c.low}
        {' · '}
        <Box component="span" sx={{ fontWeight: 700 }}>
          4
        </Box>{' '}
        {c.high}
      </Typography>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Button size="small" onClick={onEdit} disabled={busy}>
          {intl.formatMessage(messages.edit)}
        </Button>
        <Typography variant="caption" color="text.secondary">
          {intl.formatMessage(messages.ratingsCount, { n: c.ratings })}
        </Typography>
      </Stack>
    </Stack>
  );
}

/** Page through the active questions as the kiosk shows them */
function PreviewDialog({
  questions,
  at,
  onAt,
}: {
  questions: PanelSetupQuestion[];
  at: number | null;
  onAt: (at: number | null) => void;
}) {
  const intl = useIntl();
  const q = at !== null ? questions[at] : undefined;
  return (
    <Dialog open={!!q} onClose={() => onAt(null)} maxWidth="md" fullWidth aria-labelledby="panel-preview-title">
      {q && at !== null && (
        <>
          <DialogTitle id="panel-preview-title">
            {intl.formatMessage(messages.previewTitle)} · {q.shortLabel}
          </DialogTitle>
          <DialogContent>
            <KioskPreview
              kind={q.kind}
              promptUr={q.promptUr}
              promptEn={q.promptEn}
              options={q.options}
              n={at + 1}
              total={questions.length}
            />
          </DialogContent>
          <DialogActions>
            <Button startIcon={<ChevronLeftRoundedIcon />} disabled={at === 0} onClick={() => onAt(at - 1)}>
              {intl.formatMessage(messages.previous)}
            </Button>
            <Button
              endIcon={<ChevronRightRoundedIcon />}
              disabled={at >= questions.length - 1}
              onClick={() => onAt(at + 1)}
            >
              {intl.formatMessage(messages.next)}
            </Button>
            <Button variant="contained" onClick={() => onAt(null)}>
              {intl.formatMessage(messages.close)}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

function EditorSkeleton() {
  return (
    <Stack spacing={2.5}>
      <Skeleton variant="text" width={360} />
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', lg: '3fr 2fr' } }}>
        <Skeleton variant="rounded" height={520} sx={{ borderRadius: 3 }} />
        <Skeleton variant="rounded" height={360} sx={{ borderRadius: 3 }} />
      </Box>
    </Stack>
  );
}
