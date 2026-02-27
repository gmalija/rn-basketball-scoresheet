import { create } from 'zustand';

import { matchesRepository } from '../features/matches/data/matchesRepository';
import { Match } from '../features/matches/domain/types';
import { toErrorMessage } from '../shared/api/apiError';

type AppState = {
  selectedMatchId: string | null;
  matchList: Match[];
  isMatchListLoading: boolean;
  hasLoadedMatchList: boolean;
  matchListError: string | null;
  setSelectedMatchId: (matchId: string | null) => void;
  fetchMatchList: (options?: { force?: boolean }) => Promise<void>;
  clearMatchListError: () => void;
};

export const useAppStore = create<AppState>((set, get) => ({
  selectedMatchId: null,
  matchList: [],
  isMatchListLoading: false,
  hasLoadedMatchList: false,
  matchListError: null,
  setSelectedMatchId: (matchId) => set({ selectedMatchId: matchId }),
  clearMatchListError: () => set({ matchListError: null }),
  fetchMatchList: async (options) => {
    const shouldForce = options?.force ?? false;
    const { isMatchListLoading, hasLoadedMatchList } = get();

    if (isMatchListLoading) {
      return;
    }

    if (hasLoadedMatchList && !shouldForce) {
      return;
    }

    set({ isMatchListLoading: true, matchListError: null });

    try {
      const matchList = await matchesRepository.getMatchList();
      set({
        matchList,
        isMatchListLoading: false,
        hasLoadedMatchList: true,
      });
    } catch (error) {
      set({
        isMatchListLoading: false,
        hasLoadedMatchList: true,
        matchListError: toErrorMessage(error),
      });
    }
  },
}));
