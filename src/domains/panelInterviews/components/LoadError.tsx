'use client';

import { useIntl } from 'react-intl';

import { Alert, Button } from '@mui/material';

import { extractNetworkError } from '@/utils/extractNetworkError';

import messages from '../messages';

/** A failed load, with the server's message and a retry */
export function LoadError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const intl = useIntl();
  const detail = extractNetworkError(error) || intl.formatMessage(messages.unknownError);
  return (
    <Alert
      severity="error"
      sx={{ borderRadius: 3 }}
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            {intl.formatMessage(messages.retry)}
          </Button>
        ) : undefined
      }
    >
      {intl.formatMessage(messages.loadError, { error: detail })}
    </Alert>
  );
}
