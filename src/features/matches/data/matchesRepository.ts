import { ApiError } from '../../../shared/api/apiError';
import {
  Action,
  Match,
  MatchDetail,
  Team,
} from '../domain/types';
import { fetchMatchDetailResponse, fetchMatchListResponse } from './matchesApi';

export interface MatchesRepository {
  getMatchList(): Promise<Match[]>;
  getMatchDetail(matchId: string): Promise<MatchDetail>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isMatch(value: unknown): value is Match {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string'
  );
}

function isPlayer(value: unknown): value is Team['players'][number] {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string'
  );
}

function isTeam(value: unknown): value is Team {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.players) &&
    value.players.every(isPlayer)
  );
}

function isAction(value: unknown): value is Action {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.playerId === 'string' &&
    (value.code === 'SWAP_IN' || value.code === 'SWAP_OUT') &&
    (value.period === 1 ||
      value.period === 2 ||
      value.period === 3 ||
      value.period === 4) &&
    typeof value.time === 'number'
  );
}

function isMatchDetail(value: unknown): value is MatchDetail {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isTeam(value.homeTeam) &&
    isTeam(value.awayTeam) &&
    Array.isArray(value.actions) &&
    value.actions.every(isAction)
  );
}

export const matchesRepository: MatchesRepository = {
  async getMatchList() {
    const response = await fetchMatchListResponse();

    if (!Array.isArray(response) || !response.every(isMatch)) {
      throw new ApiError('Invalid match list response');
    }

    return response;
  },

  async getMatchDetail(matchId: string) {
    const response = await fetchMatchDetailResponse(matchId);

    if (!isMatchDetail(response)) {
      throw new ApiError('Invalid match detail response');
    }

    return response;
  },
};
