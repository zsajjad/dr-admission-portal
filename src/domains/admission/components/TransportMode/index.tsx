'use client';

import { useCallback } from 'react';

import { useIntl } from 'react-intl';

import { Chip, Tooltip } from '@mui/material';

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

export { messages as transportModeMessages };
