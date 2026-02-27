export type MatchPeriod = 1 | 2 | 3 | 4;

export type ActionCode = 'SWAP_IN' | 'SWAP_OUT';

export type Match = {
  id: string;
  name: string;
};

export type Player = {
  id: string;
  name: string;
};

export type Team = {
  id: string;
  name: string;
  players: Player[];
};

export type Action = {
  id: string;
  playerId: string;
  code: ActionCode;
  period: MatchPeriod;
  time: number;
};

export type MatchDetail = {
  id: string;
  name: string;
  homeTeam: Team;
  awayTeam: Team;
  actions: Action[];
};
