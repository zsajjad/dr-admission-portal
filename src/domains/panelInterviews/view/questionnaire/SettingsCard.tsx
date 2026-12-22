'use client';

import { useRef } from 'react';

import { useFormik } from 'formik';
import { useIntl } from 'react-intl';

import { Alert, Button, Card, CardContent, Grid, Stack, TextField, Typography } from '@mui/material';

import type { PanelSetup, PanelSetupCall, PanelSetupError } from '@/providers/service/panelInterview/panelSetup';

import { extractNetworkError } from '@/utils/extractNetworkError';

import messages from './messages';
import { focusFirstError, settingsSchema, toAsciiDigits } from './validation';

interface SettingsCardProps {
  setup: PanelSetup;
  busy: boolean;
  change: (call: PanelSetupCall) => Promise<unknown>;
}

/** Title, minutes per group, group title and the largest group: the questionnaire's settings */
export function SettingsCard({ setup, busy, change }: SettingsCardProps) {
  const intl = useIntl();
  const formRef = useRef<HTMLFormElement>(null);
  const l = setup.limits;
  const q = setup.questionnaire;

  const formik = useFormik({
    initialValues: {
      title: q?.title ?? '',
      slotMinutes: String(q?.slotMinutes ?? 20),
      groupTitle: q?.groupTitle ?? 'G',
      maxGroupSize: String(q?.maxGroupSize ?? 5),
    },
    enableReinitialize: true,
    validationSchema: settingsSchema(intl, l),
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values, helpers) => {
      helpers.setStatus(undefined);
      try {
        await change({
          kind: 'settings',
          data: {
            title: values.title.trim(),
            slotMinutes: Number(toAsciiDigits(values.slotMinutes.trim())),
            groupTitle: values.groupTitle.trim(),
            maxGroupSize: Number(toAsciiDigits(values.maxGroupSize.trim())),
          },
        });
      } catch (e) {
        helpers.setStatus(extractNetworkError(e as PanelSetupError));
      }
    },
  });

  const field = (name: keyof typeof formik.values) => ({
    name,
    id: `panel-settings-${name}`,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: formik.touched[name] && Boolean(formik.errors[name]),
    fullWidth: true,
    size: 'small' as const,
  });
  const help = (name: keyof typeof formik.values, hint: string) =>
    (formik.touched[name] && formik.errors[name]) || hint;

  const submit = async () => {
    const errors = await formik.validateForm();
    formik.setTouched({ title: true, slotMinutes: true, groupTitle: true, maxGroupSize: true });
    if (Object.keys(errors).length) {
      focusFirstError(errors, formRef.current);
      return;
    }
    await formik.submitForm();
  };

  return (
    <Card variant="outlined" sx={{ borderRadius: 3 }}>
      <CardContent>
        <Typography variant="h6" component="h2" sx={{ fontWeight: 600, mb: 2 }}>
          {intl.formatMessage(messages.settingsTitle)}
        </Typography>
        {!q && (
          <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
            {intl.formatMessage(messages.noQuestionnaire)}
          </Alert>
        )}
        <form
          ref={formRef}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <Grid container spacing={2}>
            <Grid size={12}>
              <TextField
                {...field('title')}
                label={intl.formatMessage(messages.title)}
                helperText={help('title', ' ')}
                slotProps={{ htmlInput: { autoComplete: 'off', enterKeyHint: 'next', maxLength: l.titleMax + 20 } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                {...field('slotMinutes')}
                label={intl.formatMessage(messages.slotMinutes)}
                helperText={help(
                  'slotMinutes',
                  intl.formatMessage(messages.slotMinutesHelp, { min: l.slotMinutesMin, max: l.slotMinutesMax }),
                )}
                slotProps={{
                  htmlInput: {
                    inputMode: 'numeric',
                    pattern: '[0-9۰-۹]*',
                    autoComplete: 'off',
                    enterKeyHint: 'next',
                    dir: 'ltr',
                  },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                {...field('maxGroupSize')}
                label={intl.formatMessage(messages.maxGroupSize)}
                helperText={help(
                  'maxGroupSize',
                  intl.formatMessage(messages.maxGroupSizeHelp, { min: l.maxGroupSizeMin, max: l.maxGroupSizeMax }),
                )}
                slotProps={{
                  htmlInput: {
                    inputMode: 'numeric',
                    pattern: '[0-9۰-۹]*',
                    autoComplete: 'off',
                    enterKeyHint: 'next',
                    dir: 'ltr',
                  },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                {...field('groupTitle')}
                label={intl.formatMessage(messages.groupTitle)}
                helperText={help(
                  'groupTitle',
                  intl.formatMessage(messages.groupTitleHelp, {
                    example: `${formik.values.groupTitle.trim() || 'G'}17`,
                  }),
                )}
                slotProps={{
                  htmlInput: {
                    autoComplete: 'off',
                    autoCapitalize: 'characters',
                    spellCheck: false,
                    enterKeyHint: 'done',
                    maxLength: l.groupTitleMax,
                  },
                }}
              />
            </Grid>
            <Grid
              size={{ xs: 12, sm: 6 }}
              sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end' }}
            >
              <Button
                type="submit"
                variant="contained"
                disabled={busy || formik.isSubmitting || (!!q && !formik.dirty)}
              >
                {intl.formatMessage(formik.isSubmitting ? messages.saving : messages.save)}
              </Button>
            </Grid>
          </Grid>
          {formik.status && (
            <Stack sx={{ mt: 1 }}>
              <Alert severity="error" sx={{ borderRadius: 2 }} role="alert">
                {intl.formatMessage(messages.saveError, { error: formik.status })}
              </Alert>
            </Stack>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
