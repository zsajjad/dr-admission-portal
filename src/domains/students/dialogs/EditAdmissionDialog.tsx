'use client';

import { useEffect, useMemo, useState } from 'react';

import { Alert, Grid, TextField } from '@mui/material';

import {
  PICKUP_NAME_MAX_LENGTH,
  TransportModeSelect,
  hasTransportProblem,
  resolveTransportMode,
  transportChanges,
} from '@/domains/admission/components/TransportMode';

import { AreaSelect } from '@/components/AreaSelect';
import { BranchSelect } from '@/components/BranchSelect';

import { useAdmissionsControllerUpdate } from '@/providers/service/admissions/admissions';
import { Gender, StudentProfileAdmission, TransportMode, UpdateAdmissionDto } from '@/providers/service/app.schemas';
import { useAreaControllerFindAll } from '@/providers/service/area/area';

import { FormattedMessage, useFormattedMessage } from '@/theme/FormattedMessage';

import { useSnackbarContext } from '@/contexts/SnackbarContext';

import { useProfileActions } from '../hooks/useProfileActions';
import messages from '../messages';

import { ProfileDialog } from './ProfileDialog';

interface EditAdmissionDialogProps {
  open: boolean;
  studentId: string;
  gender: Gender;
  admission: StudentProfileAdmission;
  onClose: () => void;
}

/** Branch, area, school and transport, through the existing PATCH /admissions/:id */
export function EditAdmissionDialog({ open, studentId, gender, admission, onClose }: EditAdmissionDialogProps) {
  const { onSuccess, onError } = useProfileActions(studentId);
  const { show } = useSnackbarContext();
  const nothingChanged = useFormattedMessage(messages.nothingChanged);
  const required = useFormattedMessage(messages.required);
  const mutation = useAdmissionsControllerUpdate();

  const initial = {
    branchId: admission.branch.id,
    areaId: admission.area.id,
    schoolName: admission.schoolName ?? '',
    schoolClass: admission.schoolClass ?? '',
    transportMode: (resolveTransportMode(admission) ?? '') as TransportMode | '',
    pickupPersonName: admission.pickupPersonName ?? '',
  };
  const [values, setValues] = useState(initial);
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    if (open) {
      setValues(initial);
      setShowErrors(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, admission.id]);

  // Core's van rules for a new mode need the class group, the gender and the chosen area's vans. Areas come from
  // the same cached query as AreaSelect.
  const { data: areasData } = useAreaControllerFindAll(
    { take: 100, branchId: values.branchId },
    { query: { enabled: open && !!values.branchId } },
  );
  const selectedArea = useMemo(
    () =>
      areasData?.data?.find((area) => area.id === values.areaId) ??
      (admission.area.id === values.areaId ? admission.area : undefined),
    [areasData?.data, values.areaId, admission.area],
  );
  const transportContext = { group: admission.classLevel.group, gender, area: selectedArea };
  const transportProblem = hasTransportProblem(values.transportMode, initial.transportMode, transportContext);

  const handleSave = () => {
    if (transportProblem) return;
    if (!values.branchId || !values.areaId) {
      setShowErrors(true);
      return;
    }
    const data: UpdateAdmissionDto = {};
    if (values.branchId !== initial.branchId) data.branchId = values.branchId;
    if (values.areaId !== initial.areaId || data.branchId) data.areaId = values.areaId;
    if (values.schoolName.trim() !== initial.schoolName) data.schoolName = values.schoolName.trim();
    if (values.schoolClass.trim() !== initial.schoolClass) data.schoolClass = values.schoolClass.trim();
    Object.assign(data, transportChanges(values, initial));
    if (!Object.keys(data).length) {
      show({ message: nothingChanged, type: 'info' });
      return;
    }
    mutation.mutate(
      { id: admission.id, data },
      {
        onSuccess: async () => {
          await onSuccess();
          onClose();
        },
        onError,
      },
    );
  };

  const branchChanged = values.branchId !== initial.branchId || values.areaId !== initial.areaId;

  return (
    <ProfileDialog
      open={open}
      title={<FormattedMessage {...messages.admissionDialogTitle} values={{ session: admission.session.name }} />}
      onClose={onClose}
      onSubmit={handleSave}
      isSubmitting={mutation.isPending}
    >
      <Grid container spacing={2}>
        <Grid size={6}>
          <BranchSelect
            size="small"
            value={values.branchId}
            onChange={(branchId) => setValues((v) => ({ ...v, branchId, areaId: '' }))}
            error={required}
            touched={showErrors && !values.branchId}
          />
        </Grid>
        <Grid size={6}>
          <AreaSelect
            size="small"
            branchId={values.branchId}
            value={values.areaId}
            onChange={(areaId) => setValues((v) => ({ ...v, areaId }))}
            error={required}
            touched={showErrors && !values.areaId}
            disabled={!values.branchId}
          />
        </Grid>
        {branchChanged && (
          <Grid size={12}>
            <Alert severity="info">
              <FormattedMessage {...messages.admissionBranchNote} />
            </Alert>
          </Grid>
        )}
        <Grid size={8}>
          <TextField
            size="small"
            fullWidth
            label={<FormattedMessage {...messages.schoolName} />}
            value={values.schoolName}
            onChange={(e) => setValues((v) => ({ ...v, schoolName: e.target.value }))}
          />
        </Grid>
        <Grid size={4}>
          <TextField
            size="small"
            fullWidth
            label={<FormattedMessage {...messages.schoolClass} />}
            value={values.schoolClass}
            onChange={(e) => setValues((v) => ({ ...v, schoolClass: e.target.value }))}
          />
        </Grid>
        <Grid size={values.transportMode === TransportMode.PARENT_PICKUP ? 6 : 12}>
          <TransportModeSelect
            size="small"
            value={values.transportMode}
            savedValue={initial.transportMode}
            onChange={(transportMode) => setValues((v) => ({ ...v, transportMode }))}
            context={transportContext}
            label={<FormattedMessage {...messages.transport} />}
          />
        </Grid>
        {values.transportMode === TransportMode.PARENT_PICKUP && (
          <Grid size={6}>
            <TextField
              size="small"
              fullWidth
              autoComplete="off"
              inputProps={{ maxLength: PICKUP_NAME_MAX_LENGTH }}
              label={<FormattedMessage {...messages.pickupPersonName} />}
              value={values.pickupPersonName}
              onChange={(e) => setValues((v) => ({ ...v, pickupPersonName: e.target.value }))}
            />
          </Grid>
        )}
      </Grid>
    </ProfileDialog>
  );
}
