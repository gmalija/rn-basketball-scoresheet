import { MatchPeriod } from '../../matches/domain/types';

export type EntryMark = 'x' | 'o';

export type PeriodEntryMarks = Record<MatchPeriod, EntryMark | null>;

export type PlayerPeriodEntries = {
  playerId: string;
  playerName: string;
  marks: PeriodEntryMarks;
};

export type TeamPeriodEntries = {
  teamId: string;
  teamName: string;
  players: PlayerPeriodEntries[];
};

export type MatchPeriodEntries = {
  homeTeamEntries: TeamPeriodEntries;
  awayTeamEntries: TeamPeriodEntries;
};

export function createEmptyPeriodMarks(): PeriodEntryMarks {
  return {
    1: null,
    2: null,
    3: null,
    4: null,
  };
}
