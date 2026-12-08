'use client';

import { ReactNode, useCallback } from 'react';

import { useIntl } from 'react-intl';

import { Chip, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';

import { ClassLevelGroup, Gender, TransportMode } from '@/providers/service/app.schemas';

import messages from './messages';

export const TRANSPORT_MODES: TransportMode[] = [TransportMode.VAN, TransportMode.SELF, TransportMode.PARENT_PICKUP];

/** Longest collector's name core accepts (PICKUP_NAME_MAX_LENGTH in core). */
export const PICKUP_NAME_MAX_LENGTH = 100;

/**
 * How the student gets to class. Older admissions have no `transportMode`; `vanRequired` still tells us when
 * it was the van. Undefined when nobody was asked.
 */
export function resolveTransportMode(admission?: {
  transportMode?: TransportMode | null;
  vanRequired?: boolean;
}): TransportMode | undefined {
  if (admission?.transportMode) return admission.transportMode;
  return admission?.vanRequired ? TransportMode.VAN : undefined;
}

export interface TransportContext {
  group?: ClassLevelGroup;
  gender?: Gender;
  area?: { hasVan?: boolean; hasBoysVan?: boolean };
}

/**
 * Why core would reject this mode for this student (docs/VAN_RULES.md in core), or undefined when it's
 * allowed or we can't tell yet.
 */
export function transportModeProblem(
  mode: TransportMode | '' | undefined,
  { group, gender, area }: TransportContext,
): keyof typeof messages | undefined {
  if (mode === TransportMode.VAN) {
    if (group === ClassLevelGroup.TIFLAN) return 'vanNotForTiflan';
    if (area && gender) {
      const areaHasVan = gender === Gender.MALE ? area.hasBoysVan : area.hasVan;
      if (!areaHasVan) return gender === Gender.MALE ? 'noBoysVan' : 'noGirlsVan';
    }
  }
  if (mode === TransportMode.SELF && group === ClassLevelGroup.TIFLAN) return 'selfNotForTiflan';
  if (mode === TransportMode.PARENT_PICKUP && group === ClassLevelGroup.NASIRAN) return 'pickupNotForNasiran';
  return undefined;
}

/** "Van", "Comes on own", or "Parent pickup · Collected by …"; "Not asked" for older admissions. */
export function useTransportModeText() {
  const intl = useIntl();
  return useCallback(
    (mode?: TransportMode, pickupPersonName?: string | null): string => {
      if (!mode) return intl.formatMessage(messages.notAsked);
      const label = intl.formatMessage(messages[mode]);
      if (mode === TransportMode.PARENT_PICKUP && pickupPersonName) {
        return `${label} · ${intl.formatMessage(messages.collectedBy, { name: pickupPersonName })}`;
      }
      return label;
    },
    [intl],
  );
}

const chipColor: Record<TransportMode, 'primary' | 'secondary' | 'default'> = {
  [TransportMode.VAN]: 'primary',
  [TransportMode.PARENT_PICKUP]: 'secondary',
  [TransportMode.SELF]: 'default',
};

interface TransportModeChipProps {
  mode?: TransportMode;
  pickupPersonName?: string | null;
}

/** A small chip for lists: green for the van, gold for parent pickup (the collector's name on hover). */
export function TransportModeChip({ mode, pickupPersonName }: TransportModeChipProps) {
  const intl = useIntl();
  if (!mode) return null;

  const chip = (
    <Chip size="small" variant="outlined" color={chipColor[mode]} label={intl.formatMessage(messages[mode])} />
  );
  if (mode !== TransportMode.PARENT_PICKUP || !pickupPersonName) return chip;

  return (
    <Tooltip title={intl.formatMessage(messages.collectedBy, { name: pickupPersonName })} arrow>
      {chip}
    </Tooltip>
  );
}

interface TransportModeSelectProps {
  value: TransportMode | '';
  onChange: (mode: TransportMode) => void;
  /** The saved mode: it stays selectable even when the rules now reject it, and core only checks a change */
  savedValue: TransportMode | '';
  context: TransportContext;
  label: ReactNode;
  size?: 'small' | 'medium';
  disabled?: boolean;
}

/**
 * Van, on their own or parent pickup. Modes core would reject for this student are disabled with the reason, and
 * a changed mode that breaks a rule shows it as an error (see `transportModeProblem`).
 */
export function TransportModeSelect({
  value,
  onChange,
  savedValue,
  context,
  label,
  size,
  disabled,
}: TransportModeSelectProps) {
  const intl = useIntl();
  const problem = value !== savedValue ? transportModeProblem(value, context) : undefined;

  return (
    <TextField
      name="transportMode"
      fullWidth
      select
      size={size}
      value={value}
      onChange={(e) => onChange(e.target.value as TransportMode)}
      error={Boolean(problem)}
      helperText={problem && intl.formatMessage(messages[problem])}
      label={label}
      disabled={disabled}
    >
      {savedValue === '' && (
        <MenuItem value="" disabled>
          {intl.formatMessage(messages.notAsked)}
        </MenuItem>
      )}
      {TRANSPORT_MODES.map((mode) => {
        const reason = transportModeProblem(mode, context);
        return (
          <MenuItem key={mode} value={mode} disabled={!!reason && mode !== savedValue}>
            <Stack>
              {intl.formatMessage(messages[mode])}
              {reason && (
                <Typography variant="caption" color="text.secondary">
                  {intl.formatMessage(messages[reason])}
                </Typography>
              )}
            </Stack>
          </MenuItem>
        );
      })}
    </TextField>
  );
}

/** True when this mode, chosen instead of the saved one, would be rejected by core */
export function hasTransportProblem(
  value: TransportMode | '',
  savedValue: TransportMode | '',
  context: TransportContext,
) {
  return value !== savedValue && Boolean(transportModeProblem(value, context));
}

/**
 * The transport fields of an update: only what changed, since core checks a named transportMode against the
 * class and area and keeps the stored mode and collector when they are left out. An empty name clears it.
 */
export function transportChanges(
  value: { transportMode: TransportMode | ''; pickupPersonName: string },
  saved: { transportMode: TransportMode | ''; pickupPersonName: string },
): { transportMode?: TransportMode; pickupPersonName?: string | null } {
  const changes: { transportMode?: TransportMode; pickupPersonName?: string | null } = {};
  const modeChanged = value.transportMode !== saved.transportMode;
  const name = value.pickupPersonName.trim();
  if (value.transportMode && modeChanged) changes.transportMode = value.transportMode;
  if (value.transportMode === TransportMode.PARENT_PICKUP && (modeChanged || name !== saved.pickupPersonName)) {
    changes.pickupPersonName = name || null;
  }
  return changes;
}

export { messages as transportModeMessages };
