/**
 * Hand-written in the shape orval generates, for the panel interviews contract v0
 * (knowledge-base/proposals/panel-interviews.md). Core's OpenAPI doesn't have the panel-interview module yet.
 * When it does, run `pnpm service:orval`, point the imports at the generated file and delete this folder.
 */
import { useQuery } from '@tanstack/react-query';
import type {
  DataTag,
  QueryClient,
  QueryFunction,
  QueryKey,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';

import type {
  PanelInterviewControllerResultsParams,
  PanelLive,
  PanelResultDetail,
  PanelResults,
} from './panelInterview.schemas';

import service from '../../../services/index';

const withQueryKey = <T extends object, K>(query: T, queryKey: K): T & { queryKey: K } => {
  const result = { queryKey } as T & { queryKey: K };
  for (const key of Object.keys(query)) {
    // The explicit queryKey always wins, as in the generated clients.
    if (key === 'queryKey') continue;
    Object.defineProperty(result, key, {
      enumerable: true,
      configurable: true,
      get: () => (query as Record<string, unknown>)[key],
    });
  }
  return result;
};

/**
 * Most core routes answer `{ message, data }`; the contract shows the bare object. Accept both, so the
 * board works whichever way the module lands. `marker` is a field only the bare object has.
 */
const unwrap = <T>(body: unknown, marker: string): T => {
  if (body && typeof body === 'object' && !(marker in body) && 'data' in body) {
    return (body as { data: T }).data;
  }
  return body as T;
};

/**
 * Rooms, groups in and on the bench, totals, throughput and the projected finish
 * @summary The live board of this evening's panel interviews
 */
export const panelInterviewControllerLive = (signal?: AbortSignal) => {
  return service<unknown>({ url: `/panel-interview/live`, method: 'GET', signal }).then((body) =>
    unwrap<PanelLive>(body, 'serverTime'),
  );
};

export const getPanelInterviewControllerLiveQueryKey = () => {
  return [`/panel-interview/live`] as const;
};

export const getPanelInterviewControllerLiveQueryOptions = <
  TData = Awaited<ReturnType<typeof panelInterviewControllerLive>>,
  TError = unknown,
>(options?: {
  query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof panelInterviewControllerLive>>, TError, TData>>;
}) => {
  const { query: queryOptions } = options ?? {};

  const queryKey = queryOptions?.queryKey ?? getPanelInterviewControllerLiveQueryKey();

  const queryFn: QueryFunction<Awaited<ReturnType<typeof panelInterviewControllerLive>>> = ({ signal }) =>
    panelInterviewControllerLive(signal);

  return { queryKey, queryFn, ...queryOptions } as UseQueryOptions<
    Awaited<ReturnType<typeof panelInterviewControllerLive>>,
    TError,
    TData
  > & { queryKey: DataTag<QueryKey, TData, TError> };
};

export type PanelInterviewControllerLiveQueryResult = NonNullable<
  Awaited<ReturnType<typeof panelInterviewControllerLive>>
>;
export type PanelInterviewControllerLiveQueryError = unknown;

/**
 * @summary The live board of this evening's panel interviews
 */
export function usePanelInterviewControllerLive<
  TData = Awaited<ReturnType<typeof panelInterviewControllerLive>>,
  TError = unknown,
>(
  options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof panelInterviewControllerLive>>, TError, TData>>;
  },
  queryClient?: QueryClient,
): UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {
  const queryOptions = getPanelInterviewControllerLiveQueryOptions(options);

  const query = useQuery(queryOptions, queryClient) as UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
  };

  return withQueryKey(query, queryOptions.queryKey);
}

/**
 * Every student in the band with the panel's decision, room and group, and the average rating per competency.
 * The competencies come with the page.
 * @summary Panel interview results, searchable by name or GR
 */
export const panelInterviewControllerResults = (
  params?: PanelInterviewControllerResultsParams,
  signal?: AbortSignal,
) => {
  return service<unknown>({ url: `/panel-interview/results`, method: 'GET', params, signal }).then((body) =>
    unwrap<PanelResults>(body, 'rows'),
  );
};

export const getPanelInterviewControllerResultsQueryKey = (params?: PanelInterviewControllerResultsParams) => {
  return [`/panel-interview/results`, ...(params ? [params] : [])] as const;
};

export const getPanelInterviewControllerResultsQueryOptions = <
  TData = Awaited<ReturnType<typeof panelInterviewControllerResults>>,
  TError = unknown,
>(
  params?: PanelInterviewControllerResultsParams,
  options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof panelInterviewControllerResults>>, TError, TData>>;
  },
) => {
  const { query: queryOptions } = options ?? {};

  const queryKey = queryOptions?.queryKey ?? getPanelInterviewControllerResultsQueryKey(params);

  const queryFn: QueryFunction<Awaited<ReturnType<typeof panelInterviewControllerResults>>> = ({ signal }) =>
    panelInterviewControllerResults(params, signal);

  return { queryKey, queryFn, ...queryOptions } as UseQueryOptions<
    Awaited<ReturnType<typeof panelInterviewControllerResults>>,
    TError,
    TData
  > & { queryKey: DataTag<QueryKey, TData, TError> };
};

export type PanelInterviewControllerResultsQueryResult = NonNullable<
  Awaited<ReturnType<typeof panelInterviewControllerResults>>
>;
export type PanelInterviewControllerResultsQueryError = unknown;

/**
 * @summary Panel interview results, searchable by name or GR
 */
export function usePanelInterviewControllerResults<
  TData = Awaited<ReturnType<typeof panelInterviewControllerResults>>,
  TError = unknown,
>(
  params?: PanelInterviewControllerResultsParams,
  options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof panelInterviewControllerResults>>, TError, TData>>;
  },
  queryClient?: QueryClient,
): UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {
  const queryOptions = getPanelInterviewControllerResultsQueryOptions(params, options);

  const query = useQuery(queryOptions, queryClient) as UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
  };

  return withQueryKey(query, queryOptions.queryKey);
}

/**
 * The student's answers, each panelist position's ratings and class pick, and the group's seats
 * @summary One student's panel interview
 */
export const panelInterviewControllerResult = (admissionId: string, signal?: AbortSignal) => {
  return service<unknown>({ url: `/panel-interview/results/${admissionId}`, method: 'GET', signal }).then((body) =>
    unwrap<PanelResultDetail>(body, 'row'),
  );
};

export const getPanelInterviewControllerResultQueryKey = (admissionId?: string) => {
  return [`/panel-interview/results/${admissionId}`] as const;
};

export const getPanelInterviewControllerResultQueryOptions = <
  TData = Awaited<ReturnType<typeof panelInterviewControllerResult>>,
  TError = unknown,
>(
  admissionId: string,
  options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof panelInterviewControllerResult>>, TError, TData>>;
  },
) => {
  const { query: queryOptions } = options ?? {};

  const queryKey = queryOptions?.queryKey ?? getPanelInterviewControllerResultQueryKey(admissionId);

  const queryFn: QueryFunction<Awaited<ReturnType<typeof panelInterviewControllerResult>>> = ({ signal }) =>
    panelInterviewControllerResult(admissionId, signal);

  return { queryKey, queryFn, enabled: !!admissionId, ...queryOptions } as UseQueryOptions<
    Awaited<ReturnType<typeof panelInterviewControllerResult>>,
    TError,
    TData
  > & { queryKey: DataTag<QueryKey, TData, TError> };
};

export type PanelInterviewControllerResultQueryResult = NonNullable<
  Awaited<ReturnType<typeof panelInterviewControllerResult>>
>;
export type PanelInterviewControllerResultQueryError = unknown;

/**
 * @summary One student's panel interview
 */
export function usePanelInterviewControllerResult<
  TData = Awaited<ReturnType<typeof panelInterviewControllerResult>>,
  TError = unknown,
>(
  admissionId: string,
  options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof panelInterviewControllerResult>>, TError, TData>>;
  },
  queryClient?: QueryClient,
): UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {
  const queryOptions = getPanelInterviewControllerResultQueryOptions(admissionId, options);

  const query = useQuery(queryOptions, queryClient) as UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
  };

  return withQueryKey(query, queryOptions.queryKey);
}
