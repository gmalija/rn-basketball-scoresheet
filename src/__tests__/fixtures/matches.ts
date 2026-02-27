import { Action, MatchDetail, Team } from '../../features/matches/domain/types';

export const HOME_PLAYER_IDS = {
  starter: 'home-p1',
  bench: 'home-p2',
  reserve: 'home-p3',
} as const;

export const AWAY_PLAYER_IDS = {
  starter: 'away-p1',
  bench: 'away-p2',
  reserve: 'away-p3',
} as const;

function createDefaultHomeTeam(): Team {
  return {
    id: 'home-team',
    name: 'Home Team',
    players: [
      { id: HOME_PLAYER_IDS.starter, name: 'Home Starter' },
      { id: HOME_PLAYER_IDS.bench, name: 'Home Bench' },
      { id: HOME_PLAYER_IDS.reserve, name: 'Home Reserve' },
    ],
  };
}

function createDefaultAwayTeam(): Team {
  return {
    id: 'away-team',
    name: 'Away Team',
    players: [
      { id: AWAY_PLAYER_IDS.starter, name: 'Away Starter' },
      { id: AWAY_PLAYER_IDS.bench, name: 'Away Bench' },
      { id: AWAY_PLAYER_IDS.reserve, name: 'Away Reserve' },
    ],
  };
}

type MatchDetailFixtureOptions = Partial<MatchDetail>;

export function createMatchDetailFixture(
  options: MatchDetailFixtureOptions = {},
): MatchDetail {
  return {
    id: options.id ?? 'match-1',
    name: options.name ?? 'Home Team vs Away Team',
    homeTeam: options.homeTeam ?? createDefaultHomeTeam(),
    awayTeam: options.awayTeam ?? createDefaultAwayTeam(),
    actions: options.actions ?? [],
  };
}

export function createActionFixture(action: Action): Action {
  return action;
}
