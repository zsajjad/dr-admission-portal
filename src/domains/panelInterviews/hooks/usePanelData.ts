import { keepPreviousData } from '@tanstack/react-query';

import {
  usePanelInterviewControllerLive,
  usePanelInterviewControllerResult,
  usePanelInterviewControllerResults,
} from '@/providers/service/panelInterview/panelInterview';
import type { PanelInterviewControllerResultsParams } from '@/providers/service/panelInterview/panelInterview.schemas';

import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi';

import { LIVE_REFRESH_MS } from '../utils';

/**
 * The live board, fetched again every 5 seconds while the tab is visible. `clockOffsetMs` is the server's clock minus
 * this computer's, so countdowns follow the server even when the laptop's clock is off.
 */
export function usePanelLive() {
  const { isAuthenticated } = useAuthenticatedApi();
  const query = usePanelInterviewControllerLive({
    query: {
      enabled: isAuthenticated,
      refetchInterval: LIVE_REFRESH_MS,
      refetchIntervalInBackground: false,
      staleTime: 0,
      retry: 1,
    },
  });
  const serverTime = query.data?.serverTime ? Date.parse(query.data.serverTime) : NaN;
  const clockOffsetMs = Number.isNaN(serverTime) || !query.dataUpdatedAt ? 0 : serverTime - query.dataUpdatedAt;
  return { ...query, clockOffsetMs };
}

/** A page of results; the previous page stays on screen while the next loads */
export function usePanelResults(params: PanelInterviewControllerResultsParams) {
  const { isAuthenticated } = useAuthenticatedApi();
  return usePanelInterviewControllerResults(params, {
    query: { enabled: isAuthenticated, placeholderData: keepPreviousData },
  });
}

/** One student's answers, marks and group, for the drawer */
export function usePanelResult(admissionId: string | null) {
  const { isAuthenticated } = useAuthenticatedApi();
  return usePanelInterviewControllerResult(admissionId ?? '', {
    query: { enabled: isAuthenticated && !!admissionId },
  });
}
