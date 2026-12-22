'use client';

import { useIntl } from 'react-intl';

import { Chip, Stack, Typography } from '@mui/material';

import type { PanelClassChoice } from '@/providers/service/panelInterview/panelInterview.schemas';

import messages from '../messages';
import { classLabel } from '../utils';

/** The panel's decision as a chip, with the class level code it became; "Not decided" when there is none */
export function DecisionChip({
  decision,
  classLevelCode,
}: {
  decision: PanelClassChoice | null;
  classLevelCode?: string | null;
}) {
  const intl = useIntl();
  if (!decision) {
    return (
      <Typography variant="body2" color="text.secondary" component="span">
        {intl.formatMessage(messages.notDecided)}
      </Typography>
    );
  }
  return (
    <Stack direction="row" spacing={1} alignItems="center" component="span">
      <Chip size="small" color="primary" label={classLabel(intl, decision)} />
      {classLevelCode && (
        <Typography variant="caption" color="text.secondary" dir="ltr" sx={{ fontFamily: 'monospace' }}>
          {classLevelCode}
        </Typography>
      )}
    </Stack>
  );
}
