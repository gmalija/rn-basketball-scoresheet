import { useCallback, useEffect } from 'react';

import { useAppStore } from '../../../../state/useAppStore';

export function useMatchList() {
  const matchList = useAppStore((state) => state.matchList);
  const isMatchListLoading = useAppStore((state) => state.isMatchListLoading);
  const hasLoadedMatchList = useAppStore((state) => state.hasLoadedMatchList);
  const matchListError = useAppStore((state) => state.matchListError);
  const fetchMatchList = useAppStore((state) => state.fetchMatchList);
  const clearMatchListError = useAppStore((state) => state.clearMatchListError);

  useEffect(() => {
    if (hasLoadedMatchList || isMatchListLoading) {
      return;
    }

    void fetchMatchList();
  }, [fetchMatchList, hasLoadedMatchList, isMatchListLoading]);

  const retry = useCallback(() => {
    clearMatchListError();
    void fetchMatchList({ force: true });
  }, [clearMatchListError, fetchMatchList]);

  return {
    matchList,
    isLoading: isMatchListLoading && matchList.length === 0,
    isRefreshing: isMatchListLoading && matchList.length > 0,
    error: matchListError,
    retry,
  };
}
