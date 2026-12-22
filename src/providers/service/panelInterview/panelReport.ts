/**
 * Hand-written in the shape orval generates, for the panel roster and calibration report
 * (GET /panel-interview/roster, /roster/export and /calibration). Replace with the generated client after
 * `pnpm service:orval`.
 */
import { useQuery } from '@tanstack/react-query';

import { config } from '@/config';

import service, { getAuthenticationToken } from '../../../services/index';
import type { PanelClassChoice } from './panelInterview.schemas';

export type PanelGroupState = 'BENCH' | 'IN_ROOM' | 'DECIDED' | 'CANCELLED';

export interface PanelReportParams {
  roomId?: string;
  evening?: string;
}

export interface PanelRosterSeat {
  seatNo: number;
  admissionId: string;
  name: string;
  grNumber: string;
  age: number;
  gender: string;
  classByAge: PanelClassChoice;
  decision: PanelClassChoice | null;
  classLevelCode: string | null;
}

export interface PanelRosterGroup {
  id: string;
  groupNo: number;
  label: string;
  state: PanelGroupState;
  evening: string;
  formedAt: string;
  startedAt: string | null;
  endedAt: string | null;
  seats: PanelRosterSeat[];
}

export interface PanelRosterPanel {
  roomId: string;
  room: string;
  groups: PanelRosterGroup[];
}

export interface PanelRoster {
  sessionName: string;
  evenings: string[];
  panels: PanelRosterPanel[];
}

export type PanelCalibrationFlag = 'LENIENT' | 'HARSH' | 'LOW_AGREEMENT' | 'EXTREMES';
export type PanelDecisionMix = Record<PanelClassChoice, number>;

export interface PanelCalibrationPanelist {
  staffUserId: string;
  staffName: string;
  roomId: string;
  room: string;
  position: 'A' | 'B' | 'C';
  groups: number;
  students: number;
  means: Record<string, number | null>;
  overall: number | null;
  leniency: number | null;
  spread: number | null;
  onesPercent: number | null;
  foursPercent: number | null;
  picksCompared: number;
  agreementPercent: number | null;
  picksAboveAge: number;
  picksBelowAge: number;
  flags: PanelCalibrationFlag[];
}

export interface PanelCalibrationPanel {
  roomId: string;
  room: string;
  decidedGroups: number;
  decidedStudents: number;
  avgMinutesPerGroup: number | null;
  helperOverrides: number;
  majorityDecisions: number;
  mixUnder18: PanelDecisionMix;
  mix18Plus: PanelDecisionMix;
}

export interface PanelCalibration {
  sessionName: string;
  competencies: Array<{ id: string; name: string }>;
  thresholds: { leniency: number; agreementPercent: number; extremesPercent: number; minStudents: number };
  panelists: PanelCalibrationPanelist[];
  panels: PanelCalibrationPanel[];
}

const unwrap = <T>(body: unknown, marker: string): T => {
  if (body && typeof body === 'object' && !(marker in body) && 'data' in body) {
    return (body as { data: T }).data;
  }
  return body as T;
};

const clean = (params: PanelReportParams) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''));

export const panelReportControllerRoster = (params: PanelReportParams, signal?: AbortSignal) =>
  service<unknown>({ url: `/panel-interview/roster`, method: 'GET', params: clean(params), signal }).then((body) =>
    unwrap<PanelRoster>(body, 'panels'),
  );

export const panelReportControllerCalibration = (params: PanelReportParams, signal?: AbortSignal) =>
  service<unknown>({ url: `/panel-interview/calibration`, method: 'GET', params: clean(params), signal }).then((body) =>
    unwrap<PanelCalibration>(body, 'panelists'),
  );

export function usePanelReportControllerRoster(params: PanelReportParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['/panel-interview/roster', clean(params)],
    queryFn: ({ signal }) => panelReportControllerRoster(params, signal),
    enabled: options?.enabled,
  });
}

export function usePanelReportControllerCalibration(params: PanelReportParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['/panel-interview/calibration', clean(params)],
    queryFn: ({ signal }) => panelReportControllerCalibration(params, signal),
    enabled: options?.enabled,
  });
}

/** Downloads the roster CSV (one row per seat) with the signed-in admin's token. */
export async function downloadPanelRosterCsv(params: PanelReportParams): Promise<void> {
  const query = new URLSearchParams(clean(params) as Record<string, string>).toString();
  const headers: Record<string, string> = { 'x-api-key': config.API_KEY ?? '', 'x-channel': 'APP_PORTAL' };
  const token = getAuthenticationToken();
  if (token) headers.Authorization = token;
  const res = await fetch(`${config.PUBLIC_API_DOMAIN}/panel-interview/roster/export${query ? `?${query}` : ''}`, {
    headers,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `panel-roster${params.evening ? `-${params.evening}` : ''}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
