'use client';

import React, { useMemo } from 'react';

import { format } from 'date-fns';
import { useFormik } from 'formik';

import { Alert, Checkbox, FormControlLabel, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';

import {
  PICKUP_NAME_MAX_LENGTH,
  TRANSPORT_MODES,
  resolveTransportMode,
  transportModeMessages,
  transportModeProblem,
} from '@/domains/admission/components/TransportMode';

import { AreaSelect } from '@/components/AreaSelect';
import { AssetUploader } from '@/components/Asset/Uploader';
import { BranchSelect } from '@/components/BranchSelect';
import { FormSkeleton } from '@/components/Skeleton/FormSkeleton';
import { SubmitButton } from '@/components/SubmitButton';

import { useAdmissionsControllerUpdate } from '@/providers/service/admissions/admissions';
import {
  Admission,
  AssetsControllerUploadPublicType,
  Gender,
  TransportMode,
  UpdateAdmissionDto,
} from '@/providers/service/app.schemas';
import { useAreaControllerFindAll } from '@/providers/service/area/area';

import { FormattedMessage, useFormattedMessage } from '@/theme/FormattedMessage';

import { useEntityDetailHandler } from '@/hooks/useEntityDetailHandler';
import { useMutationHandlers } from '@/hooks/useMutationHandlers';

import { routes } from '@/router/routes';

import messages from './messages';
import { getAdmissionValidationSchema } from './validationSchema';

interface AdmissionFormProps {
  editItem?: Admission;
  isLoading?: boolean;
  isEditMode?: boolean;
}

interface FormValues {
  name: string;
  fatherName: string;
  phone: string;
  alternatePhone?: string;
  dateOfBirth: string;
  gender: Gender;
  address?: string;
  identityNumber?: string;
  branchId: string;
  areaId: string;
  schoolName?: string;
  schoolClass?: string;
  lastYearClass?: string;
  /** Empty for older admissions where nobody was asked */
  transportMode: TransportMode | '';
  /** Who collects the student; only kept for PARENT_PICKUP */
  pickupPersonName: string;
  isMarried: boolean;
  isWorking: boolean;
  identityProofAssetId?: string;
}

export function AdmissionForm({ editItem, isLoading, isEditMode = false }: AdmissionFormProps): React.JSX.Element {
  const admissionUpdateMutation = useAdmissionsControllerUpdate();

  const validationMessages = {
    nameRequiredError: useFormattedMessage(messages.nameRequiredError),
    fatherNameRequiredError: useFormattedMessage(messages.fatherNameRequiredError),
    phoneRequiredError: useFormattedMessage(messages.phoneRequiredError),
    dateOfBirthRequiredError: useFormattedMessage(messages.dateOfBirthRequiredError),
    genderRequiredError: useFormattedMessage(messages.genderRequiredError),
    branchRequiredError: useFormattedMessage(messages.branchRequiredError),
    areaRequiredError: useFormattedMessage(messages.areaRequiredError),
    sessionRequiredError: useFormattedMessage(messages.sessionRequiredError),
  };

  const generalMessages = {
    saveSuccess: useFormattedMessage(messages.saveSuccess),
    saveError: useFormattedMessage(messages.saveError),
    failedToFetch: useFormattedMessage(messages.failedToFetch),

    //placeholder
    namePlaceholder: useFormattedMessage(messages.namePlaceholder),
    fatherNamePlaceholder: useFormattedMessage(messages.fatherNamePlaceholder),
    phonePlaceholder: useFormattedMessage(messages.phonePlaceholder),
    alternatePhonePlaceholder: useFormattedMessage(messages.alternatePhonePlaceholder),
    dateOfBirthPlaceholder: useFormattedMessage(messages.dateOfBirthPlaceholder),
    genderPlaceholder: useFormattedMessage(messages.genderPlaceholder),
    addressPlaceholder: useFormattedMessage(messages.addressPlaceholder),
    identityNumberPlaceholder: useFormattedMessage(messages.identityNumberPlaceholder),
    branchPlaceholder: useFormattedMessage(messages.branchPlaceholder),
    areaPlaceholder: useFormattedMessage(messages.areaPlaceholder),
    sessionPlaceholder: useFormattedMessage(messages.sessionPlaceholder),
    schoolNamePlaceholder: useFormattedMessage(messages.schoolNamePlaceholder),
    schoolClassPlaceholder: useFormattedMessage(messages.schoolClassPlaceholder),
    lastYearClassPlaceholder: useFormattedMessage(messages.lastYearClassPlaceholder),

    // Asset uploader
    identityProofLabel: useFormattedMessage(messages.identityProofLabel),
    identityProofHelperText: useFormattedMessage(messages.identityProofHelperText),
  };

  const initialValues: FormValues = {
    name: editItem?.student?.name || '',
    fatherName: editItem?.student?.fatherName || '',
    phone: editItem?.student?.phone || '',
    alternatePhone: editItem?.student?.alternatePhone || '',
    dateOfBirth: editItem?.student?.dateOfBirth ? format(new Date(editItem.student.dateOfBirth), 'yyyy-MM-dd') : '',
    gender: (editItem?.student?.gender as Gender) || Gender.MALE,
    address: editItem?.student?.address || '',
    identityNumber: editItem?.student?.identityNumber || '',
    branchId: editItem?.branch?.id || '',
    areaId: editItem?.area?.id || '',
    schoolName: editItem?.schoolName || '',
    schoolClass: editItem?.schoolClass || '',
    lastYearClass: editItem?.lastYearClass || '',
    transportMode: resolveTransportMode(editItem) ?? '',
    pickupPersonName: editItem?.pickupPersonName || '',
    isMarried: editItem?.isMarried || false,
    isWorking: editItem?.isWorking || false,
    identityProofAssetId: editItem?.student?.identityProofAssetId || undefined,
  };

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema: getAdmissionValidationSchema({ validationMessages }),
    enableReinitialize: true,
    onSubmit: (values, { setStatus }) => {
      setStatus(null);

      if (editItem) {
        // Send transport only when it changed: core checks a named transportMode against the class and area,
        // and keeps the stored mode (and collector) when it's left out.
        const modeChanged = values.transportMode !== initialValues.transportMode;
        const pickupNameChanged = values.pickupPersonName.trim() !== initialValues.pickupPersonName;
        const transport: Pick<UpdateAdmissionDto, 'transportMode' | 'pickupPersonName'> = {};
        if (values.transportMode && modeChanged) transport.transportMode = values.transportMode;
        if (values.transportMode === TransportMode.PARENT_PICKUP && (modeChanged || pickupNameChanged)) {
          // An empty name clears it
          transport.pickupPersonName = values.pickupPersonName.trim();
        }

        const editMutationData = {
          data: {
            name: values.name,
            fatherName: values.fatherName,
            phone: values.phone,
            alternatePhone: values.alternatePhone,
            dateOfBirth: values.dateOfBirth,
            gender: values.gender,
            address: values.address,
            identityNumber: values.identityNumber,
            branchId: values.branchId,
            areaId: values.areaId,
            schoolName: values.schoolName,
            schoolClass: values.schoolClass,
            lastYearClass: values.lastYearClass,
            ...transport,
            isMarried: values.isMarried,
            isWorking: values.isWorking,
            identityProofAssetId: values.identityProofAssetId,
          },
        };
        admissionUpdateMutation.mutate(
          {
            id: editItem?.id.toString(),
            ...editMutationData,
          },
          { onSuccess, onError },
        );
      }
    },
  });

  const { onSuccess, onError } = useMutationHandlers({
    messages: {
      successUpdate: generalMessages.saveSuccess,
      errorUpdate: generalMessages.saveError,
    },
    setSubmitting: formik.setSubmitting,
    setStatus: formik.setStatus,
    redirectTo: routes.admission.listing,
  });

  const { values, handleChange, handleBlur, handleSubmit, errors, touched, isSubmitting, setFieldValue } = formik;

  // The van rules core applies to a new transport mode: no van for Tiflan or where the area has no van for the
  // student's gender, no parent pickup for Nasiran. Areas come from the same cached query as AreaSelect.
  const { data: areasData } = useAreaControllerFindAll(
    { take: 100, branchId: values.branchId },
    { query: { enabled: !!values.branchId } },
  );
  const selectedArea = useMemo(
    () =>
      areasData?.data?.find((a) => a.id === values.areaId) ??
      (editItem?.area?.id === values.areaId ? editItem?.area : undefined),
    [areasData?.data, values.areaId, editItem?.area],
  );
  const transportContext = { group: editItem?.classLevelGroup, gender: values.gender, area: selectedArea };
  const transportChanged = values.transportMode !== initialValues.transportMode;
  const transportProblem = transportChanged ? transportModeProblem(values.transportMode, transportContext) : undefined;

  useEntityDetailHandler({
    data: editItem,
    isLoading: isLoading ?? false,
    notFoundMessage: generalMessages.failedToFetch,
    isEnabled: isEditMode,
    redirectTo: routes.admission.listing,
  });

  if (isLoading) return <FormSkeleton />;

  return (
    <Stack component="form" onSubmit={handleSubmit} sx={{ paddingBlockEnd: 2 }} spacing={2}>
      {formik.status && typeof formik.status === 'string' && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {formik.status}
        </Alert>
      )}

      {/* Student Information Section */}
      <Typography variant="h6">
        <FormattedMessage {...messages.studentInfoSection} />
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
          <TextField
            name="name"
            fullWidth
            value={values.name}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.name && errors.name}
            error={touched.name && Boolean(errors.name)}
            placeholder={generalMessages.namePlaceholder}
            label={<FormattedMessage {...messages.nameLabel} />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
          <TextField
            name="fatherName"
            fullWidth
            value={values.fatherName}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.fatherName && errors.fatherName}
            error={touched.fatherName && Boolean(errors.fatherName)}
            placeholder={generalMessages.fatherNamePlaceholder}
            label={<FormattedMessage {...messages.fatherNameLabel} />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
          <TextField
            name="phone"
            fullWidth
            value={values.phone}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.phone && errors.phone}
            error={touched.phone && Boolean(errors.phone)}
            placeholder={generalMessages.phonePlaceholder}
            label={<FormattedMessage {...messages.phoneLabel} />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
          <TextField
            name="alternatePhone"
            fullWidth
            value={values.alternatePhone}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.alternatePhone && errors.alternatePhone}
            error={touched.alternatePhone && Boolean(errors.alternatePhone)}
            placeholder={generalMessages.alternatePhonePlaceholder}
            label={<FormattedMessage {...messages.alternatePhoneLabel} />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
          <TextField
            name="dateOfBirth"
            fullWidth
            type="date"
            value={values.dateOfBirth}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.dateOfBirth && errors.dateOfBirth}
            error={touched.dateOfBirth && Boolean(errors.dateOfBirth)}
            label={<FormattedMessage {...messages.dateOfBirthLabel} />}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
          <TextField
            name="gender"
            fullWidth
            select
            value={values.gender}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.gender && errors.gender}
            error={touched.gender && Boolean(errors.gender)}
            label={<FormattedMessage {...messages.genderLabel} />}
          >
            <MenuItem value={Gender.MALE}>
              <FormattedMessage {...messages.male} />
            </MenuItem>
            <MenuItem value={Gender.FEMALE}>
              <FormattedMessage {...messages.female} />
            </MenuItem>
          </TextField>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            name="address"
            fullWidth
            multiline
            rows={2}
            value={values.address}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.address && errors.address}
            error={touched.address && Boolean(errors.address)}
            placeholder={generalMessages.addressPlaceholder}
            label={<FormattedMessage {...messages.addressLabel} />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
          <TextField
            name="identityNumber"
            fullWidth
            value={values.identityNumber}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.identityNumber && errors.identityNumber}
            error={touched.identityNumber && Boolean(errors.identityNumber)}
            placeholder={generalMessages.identityNumberPlaceholder}
            label={<FormattedMessage {...messages.identityNumberLabel} />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
          <AssetUploader
            category="admission"
            type={AssetsControllerUploadPublicType.IMAGE}
            label={generalMessages.identityProofLabel}
            helperText={generalMessages.identityProofHelperText}
            initialValue={values.identityProofAssetId ? { id: values.identityProofAssetId } : undefined}
            onUploadSuccess={(asset) => setFieldValue('identityProofAssetId', asset.id)}
            onDeleteSuccess={() => setFieldValue('identityProofAssetId', undefined)}
            onError={() => {}}
            height={120}
            disabled={isSubmitting}
          />
        </Grid>
      </Grid>

      {/* Admission Information Section */}
      <Typography variant="h6" sx={{ mt: 2 }}>
        <FormattedMessage {...messages.admissionInfoSection} />
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
          <BranchSelect
            value={values.branchId}
            onChange={(branchId) => {
              setFieldValue('branchId', branchId);
              // Reset areaId when branch changes
              setFieldValue('areaId', '');
            }}
            onBlur={() => formik.setFieldTouched('branchId', true)}
            error={errors.branchId}
            touched={touched.branchId}
            disabled={isSubmitting}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
          <AreaSelect
            value={values.areaId}
            branchId={values.branchId}
            onChange={(areaId) => setFieldValue('areaId', areaId)}
            onBlur={() => formik.setFieldTouched('areaId', true)}
            error={errors.areaId}
            touched={touched.areaId}
            disabled={isSubmitting}
          />
        </Grid>
      </Grid>

      {/* Additional Information Section */}
      <Typography variant="h6" sx={{ mt: 2 }}>
        <FormattedMessage {...messages.additionalInfoSection} />
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }}>
          <TextField
            name="schoolName"
            fullWidth
            value={values.schoolName}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.schoolName && errors.schoolName}
            error={touched.schoolName && Boolean(errors.schoolName)}
            placeholder={generalMessages.schoolNamePlaceholder}
            label={<FormattedMessage {...messages.schoolNameLabel} />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }}>
          <TextField
            name="schoolClass"
            fullWidth
            value={values.schoolClass}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.schoolClass && errors.schoolClass}
            error={touched.schoolClass && Boolean(errors.schoolClass)}
            placeholder={generalMessages.schoolClassPlaceholder}
            label={<FormattedMessage {...messages.schoolClassLabel} />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }}>
          <TextField
            name="lastYearClass"
            fullWidth
            value={values.lastYearClass}
            onBlur={handleBlur}
            onChange={handleChange}
            helperText={touched.lastYearClass && errors.lastYearClass}
            error={touched.lastYearClass && Boolean(errors.lastYearClass)}
            placeholder={generalMessages.lastYearClassPlaceholder}
            label={<FormattedMessage {...messages.lastYearClassLabel} />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }}>
          <TextField
            name="transportMode"
            fullWidth
            select
            value={values.transportMode}
            onBlur={handleBlur}
            onChange={handleChange}
            error={Boolean(transportProblem)}
            helperText={transportProblem && <FormattedMessage {...transportModeMessages[transportProblem]} />}
            label={<FormattedMessage {...messages.transportModeLabel} />}
            disabled={isSubmitting}
          >
            {initialValues.transportMode === '' && (
              <MenuItem value="" disabled>
                <FormattedMessage {...transportModeMessages.notAsked} />
              </MenuItem>
            )}
            {TRANSPORT_MODES.map((mode) => {
              const problem = transportModeProblem(mode, transportContext);
              return (
                // The saved mode stays selectable so the field still shows it
                <MenuItem key={mode} value={mode} disabled={!!problem && mode !== initialValues.transportMode}>
                  <Stack>
                    <FormattedMessage {...transportModeMessages[mode]} />
                    {problem && (
                      <Typography variant="caption" color="text.secondary">
                        <FormattedMessage {...transportModeMessages[problem]} />
                      </Typography>
                    )}
                  </Stack>
                </MenuItem>
              );
            })}
          </TextField>
        </Grid>
        {values.transportMode === TransportMode.PARENT_PICKUP && (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }}>
            <TextField
              name="pickupPersonName"
              fullWidth
              autoComplete="off"
              value={values.pickupPersonName}
              onBlur={handleBlur}
              onChange={handleChange}
              inputProps={{ maxLength: PICKUP_NAME_MAX_LENGTH }}
              helperText={touched.pickupPersonName && errors.pickupPersonName}
              error={touched.pickupPersonName && Boolean(errors.pickupPersonName)}
              label={<FormattedMessage {...messages.pickupPersonNameLabel} />}
              disabled={isSubmitting}
            />
          </Grid>
        )}
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }}>
          <FormControlLabel
            control={
              <Checkbox
                name="isMarried"
                checked={values.isMarried}
                onChange={(e) => setFieldValue('isMarried', e.target.checked)}
              />
            }
            label={<FormattedMessage {...messages.isMarriedLabel} />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }}>
          <FormControlLabel
            control={
              <Checkbox
                name="isWorking"
                checked={values.isWorking}
                onChange={(e) => setFieldValue('isWorking', e.target.checked)}
              />
            }
            label={<FormattedMessage {...messages.isWorkingLabel} />}
          />
        </Grid>
      </Grid>

      <SubmitButton
        isSubmitting={isSubmitting}
        disabled={!formik.dirty || Boolean(transportProblem)}
        isEdit={!!editItem}
        messages={{
          create: messages.create,
          update: messages.update,
          saving: messages.saving,
        }}
      />
    </Stack>
  );
}
