import { useCallback, useEffect } from 'react';

import { useAppStore } from '../../../../state/useAppStore';

export function useMatchDetail(matchId: string) {
  const matchDetail = useAppStore((state) => state.matchDetailById[matchId]);
  const isMatchDetailLoading = useAppStore(
    (state) => state.isMatchDetailLoadingById[matchId] ?? false,
  );
  const hasLoadedMatchDetail = useAppStore(
    (state) => state.hasLoadedMatchDetailById[matchId] ?? false,
  );
  const matchDetailError = useAppStore(
    (state) => state.matchDetailErrorById[matchId] ?? null,
  );
  const fetchMatchDetail = useAppStore((state) => state.fetchMatchDetail);
  const clearMatchDetailError = useAppStore((state) => state.clearMatchDetailError);

  useEffect(() => {
    if (!matchId || hasLoadedMatchDetail || isMatchDetailLoading) {
      return;
    }

    void fetchMatchDetail(matchId);
  }, [fetchMatchDetail, hasLoadedMatchDetail, isMatchDetailLoading, matchId]);

  const retry = useCallback(() => {
    if (!matchId) {
      return;
    }

    clearMatchDetailError(matchId);
    void fetchMatchDetail(matchId, { force: true });
  }, [clearMatchDetailError, fetchMatchDetail, matchId]);

  return {
    matchDetail,
    isLoading: isMatchDetailLoading && !matchDetail,
    isRefreshing: isMatchDetailLoading && !!matchDetail,
    error: matchDetailError,
    retry,
  };
}
