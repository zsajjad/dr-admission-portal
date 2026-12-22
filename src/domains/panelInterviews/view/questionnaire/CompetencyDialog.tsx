'use client';

import { useRef } from 'react';

import { useFormik } from 'formik';
import { useIntl } from 'react-intl';

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
} from '@mui/material';

import type {
  PanelSetup,
  PanelSetupCall,
  PanelSetupCompetency,
  PanelSetupError,
} from '@/providers/service/panelInterview/panelSetup';

import { extractNetworkError } from '@/utils/extractNetworkError';

import messages from './messages';
import { competencySchema, focusFirstError } from './validation';

interface CompetencyDialogProps {
  open: boolean;
  /** null: a new competency */
  competency: PanelSetupCompetency | null;
  setup: PanelSetup;
  busy: boolean;
  change: (call: PanelSetupCall) => Promise<unknown>;
  onClose: () => void;
  /** Asks before switching an active competency off mid-evening; calls `go` to carry on */
  confirmDeactivate: (c: PanelSetupCompetency, go: () => void) => void;
}

/** Add or edit a competency: its names, what a 1 and a 4 look like, and whether panels rate it */
export function CompetencyDialog({
  open,
  competency,
  setup,
  busy,
  change,
  onClose,
  confirmDeactivate,
}: CompetencyDialogProps) {
  const intl = useIntl();
  const formRef = useRef<HTMLFormElement>(null);
  const l = setup.limits;

  const formik = useFormik({
    initialValues: {
      name: competency?.name ?? '',
      nameUr: competency?.nameUr ?? '',
      low: competency?.low ?? '',
      high: competency?.high ?? '',
      isActive: competency?.isActive ?? true,
    },
    enableReinitialize: true,
    validationSchema: competencySchema(intl, l),
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values, helpers) => {
      helpers.setStatus(undefined);
      const data = {
        name: values.name.trim(),
        nameUr: values.nameUr.trim(),
        low: values.low.trim(),
        high: values.high.trim(),
        isActive: values.isActive,
      };
      const save = async () => {
        try {
          await change(
            competency ? { kind: 'updateCompetency', id: competency.id, data } : { kind: 'createCompetency', data },
          );
          onClose();
        } catch (e) {
          helpers.setStatus(extractNetworkError(e as PanelSetupError));
        }
      };
      if (competency?.isActive && !values.isActive && (setup.lock.locked || competency.ratings > 0)) {
        confirmDeactivate(competency, () => void save());
      } else {
        await save();
      }
    },
  });

  const field = (name: 'name' | 'nameUr' | 'low' | 'high') => ({
    name,
    id: `panel-c-${name}`,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: formik.touched[name] && Boolean(formik.errors[name]),
    helperText: (formik.touched[name] && formik.errors[name]) || ' ',
    fullWidth: true,
    size: 'small' as const,
  });

  const close = () => {
    formik.resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onClose={close} maxWidth="sm" fullWidth aria-labelledby="panel-competency-title">
      <DialogTitle id="panel-competency-title">
        {competency
          ? intl.formatMessage(messages.editCompetency, { name: competency.name })
          : intl.formatMessage(messages.newCompetency)}
      </DialogTitle>
      <DialogContent dividers>
        <form
          ref={formRef}
          id="panel-competency-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void (async () => {
              const errors = await formik.validateForm();
              await formik.submitForm();
              if (Object.keys(errors).length) focusFirstError(errors, formRef.current);
            })();
          }}
        >
          <Stack spacing={1}>
            <TextField
              {...field('name')}
              label={intl.formatMessage(messages.name)}
              slotProps={{ htmlInput: { dir: 'ltr', lang: 'en', autoComplete: 'off', enterKeyHint: 'next' } }}
            />
            <TextField
              {...field('nameUr')}
              label={intl.formatMessage(messages.nameUr)}
              slotProps={{
                htmlInput: { dir: 'rtl', lang: 'ur', autoComplete: 'off', spellCheck: false, enterKeyHint: 'next' },
              }}
              sx={{ '& input': { fontSize: '1.05rem' } }}
            />
            <TextField
              {...field('low')}
              multiline
              minRows={2}
              label={intl.formatMessage(messages.low)}
              slotProps={{ htmlInput: { autoComplete: 'off' } }}
            />
            <TextField
              {...field('high')}
              multiline
              minRows={2}
              label={intl.formatMessage(messages.high)}
              slotProps={{ htmlInput: { autoComplete: 'off' } }}
            />
            <FormControlLabel
              control={
                <Switch
                  name="isActive"
                  checked={formik.values.isActive}
                  onChange={(e) => void formik.setFieldValue('isActive', e.target.checked)}
                />
              }
              label={intl.formatMessage(messages.activeToggle, { name: formik.values.name.trim() || '…' })}
            />
            {formik.status && (
              <Alert severity="error" role="alert" sx={{ borderRadius: 2 }}>
                {intl.formatMessage(messages.saveError, { error: formik.status })}
              </Alert>
            )}
          </Stack>
        </form>
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>{intl.formatMessage(messages.cancel)}</Button>
        <Button
          type="submit"
          form="panel-competency-form"
          variant="contained"
          disabled={busy || formik.isSubmitting || (!!competency && !formik.dirty)}
        >
          {intl.formatMessage(formik.isSubmitting ? messages.saving : messages.save)}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
