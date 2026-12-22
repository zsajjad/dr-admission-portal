'use client';

import { ReactNode } from 'react';

import { useIntl } from 'react-intl';

import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

import messages from './messages';

export interface ConfirmState {
  title: string;
  body: ReactNode;
  /** Red button for a removal */
  danger?: boolean;
  onConfirm: () => void;
}

/** "Are you sure?" for a delete or a mid-evening deactivation */
export function ConfirmDialog({ state, onClose }: { state: ConfirmState | null; onClose: () => void }) {
  const intl = useIntl();
  return (
    <Dialog open={!!state} onClose={onClose} maxWidth="xs" fullWidth aria-labelledby="panel-confirm-title">
      {state && (
        <>
          <DialogTitle id="panel-confirm-title">{state.title}</DialogTitle>
          <DialogContent>
            <DialogContentText component="div">{state.body}</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose}>{intl.formatMessage(messages.cancel)}</Button>
            <Button
              variant="contained"
              color={state.danger ? 'error' : 'primary'}
              onClick={() => {
                state.onConfirm();
                onClose();
              }}
            >
              {intl.formatMessage(messages.confirm)}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
