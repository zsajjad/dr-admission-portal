'use client';

import { useRef } from 'react';

import { FormikErrors, FormikTouched, getIn, useFormik } from 'formik';
import { useIntl } from 'react-intl';

import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  FormLabel,
  IconButton,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';

import {
  PANEL_QUESTION_KINDS,
  type PanelQuestionKind,
  type PanelSetup,
  type PanelSetupCall,
  type PanelSetupError,
  type PanelSetupOption,
  type PanelSetupQuestion,
} from '@/providers/service/panelInterview/panelSetup';

import { extractNetworkError } from '@/utils/extractNetworkError';

import { KioskPreview } from '../../components/KioskPreview';

import messages from './messages';
import { focusFirstError, nextKey, questionSchema } from './validation';

interface QuestionValues {
  kind: PanelQuestionKind;
  promptUr: string;
  promptEn: string;
  shortLabel: string;
  options: PanelSetupOption[];
}

const blankOption = (key: string): PanelSetupOption => ({ key, textUr: '', textEn: '', short: '' });

const KIND_LABEL = { CHOOSE: messages.kindCHOOSE, RANK: messages.kindRANK, ABOUT: messages.kindABOUT } as const;
const KIND_HELP = {
  CHOOSE: messages.kindHelpCHOOSE,
  RANK: messages.kindHelpRANK,
  ABOUT: messages.kindHelpABOUT,
} as const;

interface QuestionDialogProps {
  open: boolean;
  /** null: a new question */
  question: PanelSetupQuestion | null;
  setup: PanelSetup;
  busy: boolean;
  change: (call: PanelSetupCall) => Promise<unknown>;
  onClose: () => void;
}

/**
 * Add or edit a question, with the kiosk's view of it beside the form. Once students have answered, the kind and the
 * options' keys are locked (the server refuses changing them); every text stays editable.
 */
export function QuestionDialog({ open, question, setup, busy, change, onClose }: QuestionDialogProps) {
  const intl = useIntl();
  const formRef = useRef<HTMLFormElement>(null);
  const l = setup.limits;
  // New questions can't be added once locked, so only an edit is ever locked.
  const locked = setup.lock.locked && !!question;

  const active = setup.questions.filter((q) => q.isActive);
  const n = question ? Math.max(1, active.findIndex((q) => q.id === question.id) + 1) : active.length + 1;
  const total = question?.isActive === false || !question ? active.length + 1 : active.length;

  const initialValues: QuestionValues = question
    ? {
        kind: question.kind,
        promptUr: question.promptUr,
        promptEn: question.promptEn,
        shortLabel: question.shortLabel,
        options: question.options.map((o) => ({ ...o })),
      }
    : {
        kind: 'CHOOSE',
        promptUr: '',
        promptEn: '',
        shortLabel: '',
        options: ['A', 'B', 'C', 'D'].map(blankOption),
      };

  const formik = useFormik<QuestionValues>({
    initialValues,
    enableReinitialize: true,
    validationSchema: questionSchema(intl, l),
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values, helpers) => {
      helpers.setStatus(undefined);
      const data = {
        kind: values.kind,
        promptUr: values.promptUr.trim(),
        promptEn: values.promptEn.trim(),
        shortLabel: values.shortLabel.trim(),
        options: values.options.map((o) => ({
          key: o.key.trim().toUpperCase(),
          textUr: o.textUr.trim(),
          textEn: o.textEn.trim(),
          short: o.short.trim(),
        })),
      };
      try {
        await change(question ? { kind: 'updateQuestion', id: question.id, data } : { kind: 'createQuestion', data });
        onClose();
      } catch (e) {
        helpers.setStatus(extractNetworkError(e as PanelSetupError));
      }
    },
  });

  const { values } = formik;
  const err = (name: string): string | undefined =>
    getIn(formik.touched as FormikTouched<QuestionValues>, name) ? getIn(formik.errors, name) : undefined;
  const field = (name: string) => ({
    name,
    id: `panel-q-${name.replace(/\./g, '-')}`,
    value: getIn(values, name) as string,
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: Boolean(err(name)),
    fullWidth: true,
    size: 'small' as const,
  });
  const count = (s: string, max: number) => intl.formatMessage(messages.charCount, { n: s.trim().length, max });

  const minOptions = values.kind === 'RANK' ? l.rankOptionsMin : l.optionsMin;
  const optionsError =
    typeof formik.errors.options === 'string' && formik.submitCount > 0 ? formik.errors.options : null;

  const submit = async () => {
    const errors = await formik.validateForm();
    // Touches every field, counts the attempt (for the option count error) and saves when valid.
    await formik.submitForm();
    if (Object.keys(errors).length) focusFirstError(errors as FormikErrors<unknown>, formRef.current);
  };

  const close = () => {
    formik.resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onClose={close} maxWidth="lg" fullWidth aria-labelledby="panel-question-title" scroll="paper">
      <DialogTitle id="panel-question-title">
        {question
          ? intl.formatMessage(messages.editQuestion, { n: question.order }) + ` · ${question.shortLabel}`
          : intl.formatMessage(messages.newQuestion)}
      </DialogTitle>
      <DialogContent dividers>
        <Box
          sx={{
            display: 'grid',
            gap: 3,
            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 7fr) minmax(0, 5fr)' },
            alignItems: 'start',
          }}
        >
          <form
            ref={formRef}
            noValidate
            id="panel-question-form"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <Stack spacing={2.5}>
              {locked && (
                <Alert severity="info" icon={<LockOutlinedIcon />} sx={{ borderRadius: 2 }}>
                  {intl.formatMessage(messages.structureLocked, { n: setup.lock.answered })}
                </Alert>
              )}

              <Box>
                <FormLabel id="panel-q-kind-label" sx={{ display: 'block', mb: 0.75 }}>
                  {intl.formatMessage(messages.kind)}
                </FormLabel>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  color="primary"
                  value={values.kind}
                  aria-labelledby="panel-q-kind-label"
                  aria-describedby="panel-q-kind-help"
                  disabled={locked}
                  onChange={(_, kind: PanelQuestionKind | null) => {
                    if (kind) void formik.setFieldValue('kind', kind);
                  }}
                >
                  {PANEL_QUESTION_KINDS.map((k) => (
                    <ToggleButton key={k} value={k} sx={{ px: 2 }}>
                      {intl.formatMessage(KIND_LABEL[k])}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
                <FormHelperText id="panel-q-kind-help">{intl.formatMessage(KIND_HELP[values.kind])}</FormHelperText>
              </Box>

              <TextField
                {...field('promptUr')}
                multiline
                minRows={2}
                label={intl.formatMessage(messages.promptUr)}
                helperText={err('promptUr') ?? count(values.promptUr, l.promptMax)}
                slotProps={{
                  htmlInput: { dir: 'rtl', lang: 'ur', autoComplete: 'off', spellCheck: false },
                }}
                sx={{ '& textarea': { fontSize: '1.15rem', lineHeight: 2 } }}
              />
              <TextField
                {...field('promptEn')}
                multiline
                minRows={2}
                label={intl.formatMessage(messages.promptEn)}
                helperText={err('promptEn') ?? count(values.promptEn, l.promptMax)}
                slotProps={{ htmlInput: { dir: 'ltr', lang: 'en', autoComplete: 'off' } }}
              />
              <TextField
                {...field('shortLabel')}
                label={intl.formatMessage(messages.shortLabel)}
                helperText={
                  err('shortLabel') ??
                  intl.formatMessage(messages.shortLabelHelp, {
                    n: values.shortLabel.trim().length,
                    max: l.shortLabelMax,
                  })
                }
                slotProps={{ htmlInput: { autoComplete: 'off', enterKeyHint: 'next' } }}
              />

              <Box
                component="fieldset"
                sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}
                aria-describedby="panel-q-options-help"
              >
                <Stack direction="row" alignItems="baseline" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography component="legend" variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {intl.formatMessage(messages.options)}
                  </Typography>
                </Stack>
                <FormHelperText id="panel-q-options-help" sx={{ mt: 0, mb: 1.5 }}>
                  {intl.formatMessage(messages.optionsHelp, {
                    min: l.optionsMin,
                    max: l.optionsMax,
                    rankMin: l.rankOptionsMin,
                  })}
                </FormHelperText>
                <Stack spacing={1.5}>
                  {values.options.map((o, i) => {
                    const shortLen = o.short.trim().length;
                    const shortLong = shortLen > l.optionShortHint;
                    return (
                      <Box
                        key={i}
                        sx={{
                          display: 'grid',
                          gap: 1.25,
                          // Option texts run to ~300 characters, so Urdu and English each get the full width.
                          gridTemplateColumns: '72px minmax(0, 1fr) auto',
                          alignItems: 'start',
                          p: 1.25,
                          borderRadius: 2,
                          border: 1,
                          borderColor: 'divider',
                        }}
                      >
                        <TextField
                          {...field(`options.${i}.key`)}
                          label={intl.formatMessage(messages.optionKey)}
                          disabled={locked}
                          helperText={err(`options.${i}.key`) ?? ' '}
                          slotProps={{
                            htmlInput: {
                              maxLength: 1,
                              autoCapitalize: 'characters',
                              autoComplete: 'off',
                              spellCheck: false,
                              style: { textTransform: 'uppercase', textAlign: 'center' },
                            },
                          }}
                        />
                        <TextField
                          {...field(`options.${i}.textUr`)}
                          multiline
                          minRows={1}
                          maxRows={8}
                          label={intl.formatMessage(messages.optionTextUr)}
                          helperText={err(`options.${i}.textUr`) ?? count(o.textUr, l.optionTextMax)}
                          slotProps={{ htmlInput: { dir: 'rtl', lang: 'ur', autoComplete: 'off', spellCheck: false } }}
                          sx={{ '& textarea': { fontSize: '1.05rem', lineHeight: 1.9 } }}
                        />
                        <Box sx={{ gridColumn: '2 / 3', gridRow: 2 }}>
                          <TextField
                            {...field(`options.${i}.textEn`)}
                            multiline
                            minRows={1}
                            maxRows={8}
                            label={intl.formatMessage(messages.optionTextEn)}
                            helperText={err(`options.${i}.textEn`) ?? count(o.textEn, l.optionTextMax)}
                            slotProps={{ htmlInput: { dir: 'ltr', lang: 'en', autoComplete: 'off' } }}
                          />
                        </Box>
                        <Tooltip
                          title={
                            locked
                              ? intl.formatMessage(messages.structureLocked, { n: setup.lock.answered })
                              : intl.formatMessage(messages.removeOption, { key: o.key || i + 1 })
                          }
                        >
                          <span style={{ gridRow: 1, gridColumn: -2 }}>
                            <IconButton
                              aria-label={intl.formatMessage(messages.removeOption, { key: o.key || i + 1 })}
                              disabled={locked || values.options.length <= minOptions}
                              onClick={() =>
                                void formik.setFieldValue(
                                  'options',
                                  values.options.filter((_, j) => j !== i),
                                )
                              }
                            >
                              <DeleteOutlineRoundedIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Box sx={{ gridColumn: '2 / 3' }}>
                          <TextField
                            {...field(`options.${i}.short`)}
                            label={intl.formatMessage(messages.optionShort)}
                            helperText={
                              err(`options.${i}.short`) ??
                              (shortLong
                                ? intl.formatMessage(messages.optionShortLong, { n: shortLen, max: l.optionShortMax })
                                : count(o.short, l.optionShortMax))
                            }
                            slotProps={{
                              htmlInput: { autoComplete: 'off', enterKeyHint: 'next' },
                              formHelperText: {
                                sx: shortLong && !err(`options.${i}.short`) ? { color: 'warning.dark' } : {},
                              },
                            }}
                          />
                        </Box>
                      </Box>
                    );
                  })}
                </Stack>
                {optionsError && (
                  <FormHelperText error role="alert" sx={{ mt: 1 }}>
                    {optionsError}
                  </FormHelperText>
                )}
                <Button
                  startIcon={<AddRoundedIcon />}
                  sx={{ mt: 1.5 }}
                  disabled={locked || values.options.length >= l.optionsMax}
                  onClick={() =>
                    void formik.setFieldValue('options', [
                      ...values.options,
                      blankOption(nextKey(values.options.map((x) => x.key.trim().toUpperCase()))),
                    ])
                  }
                >
                  {intl.formatMessage(messages.addOption)}
                </Button>
              </Box>

              {formik.status && (
                <Alert severity="error" role="alert" sx={{ borderRadius: 2 }}>
                  {intl.formatMessage(messages.saveError, { error: formik.status })}
                </Alert>
              )}
            </Stack>
          </form>

          <Box sx={{ position: { md: 'sticky' }, top: 0 }}>
            <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
              {intl.formatMessage(messages.previewTitle)}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
              {intl.formatMessage(messages.previewNote)}
            </Typography>
            <KioskPreview
              kind={values.kind}
              promptUr={values.promptUr.trim()}
              promptEn={values.promptEn.trim()}
              options={values.options.map((o) => ({ ...o, key: o.key.trim().toUpperCase() }))}
              n={n}
              total={total}
              emptyText={intl.formatMessage(messages.kioskEmpty)}
            />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>{intl.formatMessage(messages.cancel)}</Button>
        <Button
          type="submit"
          form="panel-question-form"
          variant="contained"
          disabled={busy || formik.isSubmitting || (!!question && !formik.dirty)}
        >
          {intl.formatMessage(formik.isSubmitting ? messages.saving : messages.save)}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
