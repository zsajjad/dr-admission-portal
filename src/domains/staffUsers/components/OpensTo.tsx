'use client';

/*
 * "Opens to": the screen the staff app opens after sign-in and on every start (core StaffUser.defaultScreen).
 * Hand-written types until orval regenerates StaffUserEntity / UpdateStaffUserDto with defaultScreen.
 */
import { defineMessages, useIntl } from 'react-intl';

import { Chip, MenuItem, Stack, TextField } from '@mui/material';

import { usePanelInterviewControllerLive } from '@/providers/service/panelInterview/panelInterview';

export type StaffDefaultScreenKind = 'PANEL_KIOSK' | 'PANEL_DESK' | 'PANELIST' | 'PANEL_HELPER';
export type PanelPosition = 'A' | 'B' | 'C';
export interface StaffDefaultScreen {
  kind: StaffDefaultScreenKind;
  roomId?: string;
  position?: PanelPosition;
}

const KINDS: StaffDefaultScreenKind[] = ['PANEL_KIOSK', 'PANEL_DESK', 'PANELIST', 'PANEL_HELPER'];
const POSITIONS: PanelPosition[] = ['A', 'B', 'C'];

const scope = 'domains.staffUsers.opensTo';
const messages = defineMessages({
  label: { id: `${scope}.label`, defaultMessage: 'Opens to' },
  hint: {
    id: `${scope}.hint`,
    defaultMessage: 'The screen the staff app opens on every start. The user needs the matching role.',
  },
  HOME: { id: `${scope}.home`, defaultMessage: 'Home' },
  PANEL_KIOSK: { id: `${scope}.kiosk`, defaultMessage: 'WR1 questionnaire kiosk' },
  PANEL_DESK: { id: `${scope}.desk`, defaultMessage: 'WR2 desk' },
  PANELIST: { id: `${scope}.panelist`, defaultMessage: 'Panelist' },
  PANEL_HELPER: { id: `${scope}.helper`, defaultMessage: 'Panel helper' },
  panel: { id: `${scope}.panel`, defaultMessage: 'Panel' },
  position: { id: `${scope}.position`, defaultMessage: 'Panelist' },
  pickPanel: { id: `${scope}.pickPanel`, defaultMessage: 'Pick a panel' },
  pickPosition: { id: `${scope}.pickPosition`, defaultMessage: 'Pick A, B or C' },
  noRooms: { id: `${scope}.noRooms`, defaultMessage: 'No panels set up for this session' },
});

/** The panel rooms of the current session ("Panel 1" to "Panel 4"). */
export function usePanelRooms(enabled = true) {
  const { data } = usePanelInterviewControllerLive({ query: { enabled, staleTime: 60_000, retry: false } });
  return ((data as { rooms?: { id: string; name: string }[] } | undefined)?.rooms ?? []).map(({ id, name }) => ({
    id,
    name,
  }));
}

/** "Panel 2 · Panelist B", "WR2 desk" or "Home". */
export function useOpensToLabel(rooms: { id: string; name: string }[]) {
  const intl = useIntl();
  return (s?: StaffDefaultScreen | null) => {
    if (!s) return intl.formatMessage(messages.HOME);
    const kind = intl.formatMessage(messages[s.kind]);
    if (!s.roomId) return kind;
    const room = rooms.find((r) => r.id === s.roomId)?.name ?? intl.formatMessage(messages.panel);
    return `${room} · ${kind}${s.position ? ` ${s.position}` : ''}`;
  };
}

export function OpensToChip({
  screen,
  rooms,
}: {
  screen?: StaffDefaultScreen | null;
  rooms: { id: string; name: string }[];
}) {
  const label = useOpensToLabel(rooms);
  if (!screen) return null;
  return <Chip size="small" variant="outlined" color="primary" label={label(screen)} />;
}

/** Is the choice complete enough to send? */
export const opensToComplete = (s: StaffDefaultScreen | null) =>
  !s ||
  (((s.kind !== 'PANELIST' && s.kind !== 'PANEL_HELPER') || !!s.roomId) && (s.kind !== 'PANELIST' || !!s.position));

interface OpensToFieldProps {
  value: StaffDefaultScreen | null;
  onChange: (value: StaffDefaultScreen | null) => void;
  touched: boolean;
  enabled: boolean;
}

export function OpensToField({ value, onChange, touched, enabled }: OpensToFieldProps) {
  const intl = useIntl();
  const rooms = usePanelRooms(enabled);
  const kind = value?.kind ?? '';
  const inRoom = kind === 'PANELIST' || kind === 'PANEL_HELPER';
  const roomMissing = touched && inRoom && !value?.roomId;
  const positionMissing = touched && kind === 'PANELIST' && !value?.position;

  const setKind = (k: string) => {
    if (!k) return onChange(null);
    const next = k as StaffDefaultScreenKind;
    const keepRoom = (next === 'PANELIST' || next === 'PANEL_HELPER') && value?.roomId ? { roomId: value.roomId } : {};
    const keepPosition = next === 'PANELIST' && value?.position ? { position: value.position } : {};
    onChange({ kind: next, ...keepRoom, ...keepPosition });
  };

  return (
    <Stack spacing={1.5}>
      <TextField
        select
        size="small"
        fullWidth
        label={intl.formatMessage(messages.label)}
        helperText={intl.formatMessage(messages.hint)}
        value={kind}
        onChange={(e) => setKind(e.target.value)}
        slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
      >
        <MenuItem value="">{intl.formatMessage(messages.HOME)}</MenuItem>
        {KINDS.map((k) => (
          <MenuItem key={k} value={k}>
            {intl.formatMessage(messages[k])}
          </MenuItem>
        ))}
      </TextField>
      {inRoom && value && (
        <Stack direction="row" spacing={1.5}>
          <TextField
            select
            size="small"
            fullWidth
            required
            label={intl.formatMessage(messages.panel)}
            value={value.roomId ?? ''}
            onChange={(e) => onChange({ ...value, roomId: e.target.value })}
            error={roomMissing || rooms.length === 0}
            helperText={
              rooms.length === 0
                ? intl.formatMessage(messages.noRooms)
                : roomMissing
                  ? intl.formatMessage(messages.pickPanel)
                  : ' '
            }
          >
            {rooms.map((r) => (
              <MenuItem key={r.id} value={r.id}>
                {r.name}
              </MenuItem>
            ))}
          </TextField>
          {kind === 'PANELIST' && (
            <TextField
              select
              size="small"
              required
              sx={{ minWidth: 140 }}
              label={intl.formatMessage(messages.position)}
              value={value.position ?? ''}
              onChange={(e) => onChange({ ...value, position: e.target.value as PanelPosition })}
              error={positionMissing}
              helperText={positionMissing ? intl.formatMessage(messages.pickPosition) : ' '}
            >
              {POSITIONS.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>
          )}
        </Stack>
      )}
    </Stack>
  );
}

export const opensToMessages = messages;
