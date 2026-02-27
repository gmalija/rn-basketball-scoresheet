import { create } from 'zustand';

type AppState = {
  selectedMatchId: string | null;
  setSelectedMatchId: (matchId: string | null) => void;
};

export const useAppStore = create<AppState>((set) => ({
  selectedMatchId: null,
  setSelectedMatchId: (matchId) => set({ selectedMatchId: matchId }),
}));
