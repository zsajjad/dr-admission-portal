'use client';

import { useIntl } from 'react-intl';

import { VerifiedOutlined as VerifiedIcon } from '@mui/icons-material';
import { Chip, Tooltip } from '@mui/material';

import { formatDate } from '@/domains/students/utils';

import messages from './messages';

interface PhoneVerifiedBadgeProps {
  /** When a parent last proved they hold the student's number; nothing is shown when it's empty */
  verifiedAt?: string | null;
  /** Only the icon (the label and date are in the tooltip), for table cells */
  compact?: boolean;
}

/** A small green "Phone verified" badge with its date, for students whose parent verified the number */
export function PhoneVerifiedBadge({ verifiedAt, compact = false }: PhoneVerifiedBadgeProps) {
  const intl = useIntl();
  if (!verifiedAt) return null;

  const date = formatDate(verifiedAt);
  if (compact) {
    const hint = intl.formatMessage(messages.verifiedHint, { date });
    return (
      <Tooltip title={hint} arrow>
        <VerifiedIcon fontSize="small" color="success" role="img" aria-label={hint} />
      </Tooltip>
    );
  }
  return (
    <Tooltip title={intl.formatMessage(messages.verifiedHint, { date })} arrow>
      <Chip
        // A span, so it can sit inside a line of text
        component="span"
        size="small"
        color="success"
        variant="outlined"
        icon={<VerifiedIcon />}
        label={intl.formatMessage(messages.verifiedOn, { date })}
      />
    </Tooltip>
  );
}
