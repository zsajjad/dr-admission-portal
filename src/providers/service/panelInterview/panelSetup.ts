/**
 * Hand-written, like panelInterview.ts, for core's questionnaire editor routes under /panel-interview/setup
 * (permission panel.manage). When orval generates them, point the imports at the generated file and delete this one.
 * Every change answers `{ message, data }` with the whole setup, which replaces the cached copy.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import service from '../../../services/index';

export type PanelQuestionKind = 'CHOOSE' | 'RANK' | 'ABOUT';
export const PANEL_QUESTION_KINDS: PanelQuestionKind[] = ['CHOOSE', 'RANK', 'ABOUT'];

export interface PanelSetupOption {
  key: string;
  textUr: string;
  textEn: string;
  short: string;
}

export interface PanelSetupQuestion {
  id: string;
  order: number;
  kind: PanelQuestionKind;
  promptUr: string;
  promptEn: string;
  shortLabel: string;
  options: PanelSetupOption[];
  isActive: boolean;
  updatedAt?: string;
}

export interface PanelSetupCompetency {
  id: string;
  name: string;
  nameUr: string;
  low: string;
  high: string;
  order: number;
  isActive: boolean;
  ratings: number;
}

export interface PanelSetupQuestionnaire {
  id: string;
  title: string;
  slotMinutes: number;
  groupTitle: string;
  maxGroupSize: number;
}

export interface PanelSetupLimits {
  titleMax: number;
  slotMinutesMin: number;
  slotMinutesMax: number;
  groupTitleMax: number;
  maxGroupSizeMin: number;
  maxGroupSizeMax: number;
  questionsMax: number;
  promptMax: number;
  shortLabelMax: number;
  optionsMin: number;
  optionsMax: number;
  rankOptionsMin: number;
  optionTextMax: number;
  optionShortMax: number;
  optionShortHint: number;
  competenciesMax: number;
  competencyNameMax: number;
  competencyLevelMax: number;
}

export interface PanelSetup {
  sessionId: string;
  sessionName: string;
  questionnaire?: PanelSetupQuestionnaire;
  questions: PanelSetupQuestion[];
  competencies: PanelSetupCompetency[];
  lock: { locked: boolean; answered: number };
  limits: PanelSetupLimits;
}

export interface PanelSetupResponse {
  message: string;
  data: PanelSetup;
}

export type PanelSettingsInput = Partial<Omit<PanelSetupQuestionnaire, 'id'>>;
export type PanelQuestionInput = Pick<PanelSetupQuestion, 'kind' | 'promptUr' | 'promptEn' | 'shortLabel' | 'options'>;
export type PanelCompetencyInput = Pick<PanelSetupCompetency, 'name' | 'nameUr' | 'low' | 'high'> & {
  isActive?: boolean;
};

/** A refused change: core's `{ statusCode, code, message }` */
export interface PanelSetupError {
  statusCode?: number;
  code?: string;
  message?: string | string[];
}

const BASE = '/panel-interview/setup';

export const getPanelSetupQueryKey = () => [BASE] as const;

export const panelSetupGet = (signal?: AbortSignal) => service<PanelSetup>({ url: BASE, method: 'GET', signal });

/** @summary The session's questionnaire, questions and competencies (inactive too) and the lock */
export function usePanelSetup(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: getPanelSetupQueryKey(),
    queryFn: ({ signal }) => panelSetupGet(signal),
    enabled: options?.enabled ?? true,
    // Answers arrive all evening: keep the lock count fresh while the page is open.
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });
}

type Call =
  | { kind: 'settings'; data: PanelSettingsInput }
  | { kind: 'createQuestion'; data: PanelQuestionInput }
  | { kind: 'updateQuestion'; id: string; data: Partial<PanelQuestionInput> }
  | { kind: 'questionActive'; id: string; isActive: boolean }
  | { kind: 'deleteQuestion'; id: string }
  | { kind: 'orderQuestions'; ids: string[] }
  | { kind: 'createCompetency'; data: PanelCompetencyInput }
  | { kind: 'updateCompetency'; id: string; data: Partial<PanelCompetencyInput> }
  | { kind: 'orderCompetencies'; ids: string[] };

const request = (call: Call): Promise<PanelSetupResponse> => {
  const send = (method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE', url: string, data?: unknown) =>
    service<PanelSetupResponse>({ url: `${BASE}${url}`, method, ...(data ? { data } : {}) });
  switch (call.kind) {
    case 'settings':
      return send('PATCH', '/settings', call.data);
    case 'createQuestion':
      return send('POST', '/questions', call.data);
    case 'updateQuestion':
      return send('PATCH', `/questions/${call.id}`, call.data);
    case 'questionActive':
      return call.isActive
        ? send('PATCH', `/questions/${call.id}/activate`)
        : send('DELETE', `/questions/${call.id}/deactivate`);
    case 'deleteQuestion':
      return send('DELETE', `/questions/${call.id}`);
    case 'orderQuestions':
      return send('PUT', '/questions/order', { ids: call.ids });
    case 'createCompetency':
      return send('POST', '/competencies', call.data);
    case 'updateCompetency':
      return send('PATCH', `/competencies/${call.id}`, call.data);
    case 'orderCompetencies':
      return send('PUT', '/competencies/order', { ids: call.ids });
  }
};

/** Any change to the setup; the answer replaces the cached setup. On an error, the setup is fetched again. */
export function usePanelSetupChange() {
  const client = useQueryClient();
  return useMutation<PanelSetupResponse, PanelSetupError, Call>({
    mutationFn: request,
    onSuccess: (res) => client.setQueryData(getPanelSetupQueryKey(), res.data),
    onError: () => void client.invalidateQueries({ queryKey: getPanelSetupQueryKey() }),
  });
}

export type PanelSetupCall = Call;
