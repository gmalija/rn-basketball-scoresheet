import { create } from 'zustand';

import { matchesRepository } from '../features/matches/data/matchesRepository';
import { Match, MatchDetail } from '../features/matches/domain/types';
import { toErrorMessage } from '../shared/api/apiError';

type AppState = {
  selectedMatchId: string | null;
  matchList: Match[];
  isMatchListLoading: boolean;
  hasLoadedMatchList: boolean;
  matchListError: string | null;
  matchDetailById: Record<string, MatchDetail | undefined>;
  isMatchDetailLoadingById: Record<string, boolean | undefined>;
  hasLoadedMatchDetailById: Record<string, boolean | undefined>;
  matchDetailErrorById: Record<string, string | null | undefined>;
  setSelectedMatchId: (matchId: string | null) => void;
  fetchMatchList: (options?: { force?: boolean }) => Promise<void>;
  fetchMatchDetail: (matchId: string, options?: { force?: boolean }) => Promise<void>;
  clearMatchListError: () => void;
  clearMatchDetailError: (matchId: string) => void;
};

export const useAppStore = create<AppState>((set, get) => ({
  selectedMatchId: null,
  matchList: [],
  isMatchListLoading: false,
  hasLoadedMatchList: false,
  matchListError: null,
  matchDetailById: {},
  isMatchDetailLoadingById: {},
  hasLoadedMatchDetailById: {},
  matchDetailErrorById: {},
  setSelectedMatchId: (matchId) => set({ selectedMatchId: matchId }),
  clearMatchListError: () => set({ matchListError: null }),
  clearMatchDetailError: (matchId) =>
    set((state) => ({
      matchDetailErrorById: {
        ...state.matchDetailErrorById,
        [matchId]: null,
      },
    })),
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
  fetchMatchDetail: async (matchId, options) => {
    const shouldForce = options?.force ?? false;
    const {
      isMatchDetailLoadingById,
      hasLoadedMatchDetailById,
      matchDetailById,
    } = get();
    const isMatchDetailLoading = isMatchDetailLoadingById[matchId] ?? false;
    const hasLoadedMatchDetail = hasLoadedMatchDetailById[matchId] ?? false;
    const cachedMatchDetail = matchDetailById[matchId];

    if (isMatchDetailLoading) {
      return;
    }

    if (hasLoadedMatchDetail && cachedMatchDetail && !shouldForce) {
      return;
    }

    set((state) => ({
      isMatchDetailLoadingById: {
        ...state.isMatchDetailLoadingById,
        [matchId]: true,
      },
      matchDetailErrorById: {
        ...state.matchDetailErrorById,
        [matchId]: null,
      },
    }));

    try {
      const matchDetail = await matchesRepository.getMatchDetail(matchId);
      set((state) => ({
        matchDetailById: {
          ...state.matchDetailById,
          [matchId]: matchDetail,
        },
        isMatchDetailLoadingById: {
          ...state.isMatchDetailLoadingById,
          [matchId]: false,
        },
        hasLoadedMatchDetailById: {
          ...state.hasLoadedMatchDetailById,
          [matchId]: true,
        },
      }));
    } catch (error) {
      set((state) => ({
        isMatchDetailLoadingById: {
          ...state.isMatchDetailLoadingById,
          [matchId]: false,
        },
        hasLoadedMatchDetailById: {
          ...state.hasLoadedMatchDetailById,
          [matchId]: true,
        },
        matchDetailErrorById: {
          ...state.matchDetailErrorById,
          [matchId]: toErrorMessage(error),
        },
      }));
    }
  },
}));
