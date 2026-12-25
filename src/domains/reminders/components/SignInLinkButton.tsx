'use client';

import { FormEvent, useMemo, useState } from 'react';

import { useIntl } from 'react-intl';

import { ContentCopy as CopyIcon, Link as LinkIcon } from '@mui/icons-material';
import {
  Alert,
  Button,
  ButtonProps,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { FamilySignInLinkEntity } from '@/providers/service/app.schemas';
import { useFamilyRemindersControllerSignInLink } from '@/providers/service/family-reminders/family-reminders';

import { useSnackbarContext } from '@/contexts/SnackbarContext';

import { extractNetworkError } from '@/utils/extractNetworkError';

import messages from '../messages';
import { useRemindersAccess } from '../permissions';
import { linkPhones, mobileKey, showLinkPhone } from '../rules';

interface SignInLinkButtonProps {
  /**
   * The family's numbers, in any form. One: its link is made at once. Several: staff pick the number of the chat.
   * None: staff type the number (a family with no student on record yet).
   */
  phones?: readonly (string | null | undefined)[];
  /** The button's words. Default: "Sign-in link". */
  label?: string;
  variant?: ButtonProps['variant'];
}

/**
 * A family's personal sign-in link for staff to paste into a chat the parent started: free, and the family signs
 * in on the website with no code. Shown only with families.remind; core checks the same permission and makes the
 * link for any Pakistani mobile, on the reminder lists or not.
 */
export function SignInLinkButton({ phones, label, variant = 'text' }: SignInLinkButtonProps) {
  const intl = useIntl();
  const snackbar = useSnackbarContext();
  const { canSend } = useRemindersAccess();
  const create = useFamilyRemindersControllerSignInLink();

  const choices = useMemo(() => linkPhones(phones ?? []), [phones]);
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [made, setMade] = useState<FamilySignInLinkEntity | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [badPhone, setBadPhone] = useState(false);

  if (!canSend) return null;

  const make = (number: string) => {
    setMade(null);
    setCopyFailed(false);
    create.mutate({ data: { phone: number } }, { onSuccess: (res) => setMade(res.data) });
  };

  const start = () => {
    create.reset();
    setMade(null);
    setCopyFailed(false);
    setPhone(choices[0] ?? '');
    setBadPhone(false);
    setOpen(true);
    // One number on record: nothing to choose, so the link is made with the same click.
    if (choices.length === 1) make(choices[0]);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Said here, next to the field, before core is asked.
    const key = mobileKey(phone);
    setBadPhone(!key);
    if (key) make(key);
  };

  const copy = async () => {
    if (!made) return;
    try {
      await navigator.clipboard.writeText(made.link);
      snackbar.show({ message: intl.formatMessage(messages.linkCopied), type: 'success' });
      setOpen(false);
    } catch {
      // No clipboard here (an old browser, or a page not on https): the link stays on screen to copy by hand.
      setCopyFailed(true);
    }
  };

  const expires = made
    ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(made.expiresAt),
      )
    : '';

  return (
    <>
      <Button size="small" variant={variant} startIcon={<LinkIcon />} onClick={start}>
        {label ?? intl.formatMessage(messages.link)}
      </Button>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{intl.formatMessage(messages.linkTitle)}</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              {intl.formatMessage(messages.linkHelp)}
            </Typography>

            {!made && choices.length !== 1 && (
              <form id="sign-in-link-form" onSubmit={submit} noValidate>
                {choices.length > 1 ? (
                  <RadioGroup
                    aria-label={intl.formatMessage(messages.linkWhich)}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  >
                    <Typography variant="subtitle2">{intl.formatMessage(messages.linkWhich)}</Typography>
                    {choices.map((p) => (
                      <FormControlLabel
                        key={p}
                        value={p}
                        control={<Radio size="small" />}
                        label={<span dir="ltr">{showLinkPhone(p)}</span>}
                      />
                    ))}
                  </RadioGroup>
                ) : (
                  <TextField
                    autoFocus
                    fullWidth
                    size="small"
                    type="tel"
                    name="family-mobile"
                    autoComplete="off"
                    label={intl.formatMessage(messages.linkPhone)}
                    placeholder="0300 1234567"
                    error={badPhone}
                    helperText={intl.formatMessage(badPhone ? messages.linkPhoneBad : messages.linkPhoneHelp)}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setBadPhone(false);
                    }}
                    slotProps={{ htmlInput: { inputMode: 'tel', maxLength: 20, dir: 'ltr' } }}
                  />
                )}
              </form>
            )}

            {create.isPending && (
              <Stack direction="row" spacing={1} alignItems="center">
                <CircularProgress size={18} />
                <Typography variant="body2">{intl.formatMessage(messages.linkMaking)}</Typography>
              </Stack>
            )}
            {create.isError && (
              <Alert severity="error" role="alert">
                {extractNetworkError(create.error) || intl.formatMessage(messages.linkFailed)}
              </Alert>
            )}

            {made && (
              <>
                <TextField
                  fullWidth
                  multiline
                  size="small"
                  label={intl.formatMessage(messages.linkFor, { phone: showLinkPhone(made.phone) })}
                  value={made.link}
                  onFocus={(e) => e.target.select()}
                  slotProps={{
                    htmlInput: { readOnly: true, dir: 'ltr', style: { fontFamily: 'monospace', fontSize: 12 } },
                  }}
                />
                <Alert severity={copyFailed ? 'warning' : 'info'} role={copyFailed ? 'alert' : undefined}>
                  {intl.formatMessage(copyFailed ? messages.linkCopyByHand : messages.linkOnlyFor, {
                    phone: showLinkPhone(made.phone),
                    date: expires,
                  })}
                </Alert>
              </>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>{intl.formatMessage(messages.linkClose)}</Button>
          {made ? (
            <Button variant="contained" startIcon={<CopyIcon />} onClick={copy} autoFocus>
              {intl.formatMessage(messages.linkCopy)}
            </Button>
          ) : choices.length === 1 ? (
            create.isError && (
              <Button variant="contained" onClick={() => make(choices[0])}>
                {intl.formatMessage(messages.linkRetry)}
              </Button>
            )
          ) : (
            <Button
              type="submit"
              form="sign-in-link-form"
              variant="contained"
              disabled={!phone.trim() || create.isPending}
            >
              {intl.formatMessage(messages.linkMake)}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}
