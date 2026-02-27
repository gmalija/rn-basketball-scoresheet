import { Action, MatchDetail, MatchPeriod, Team } from '../../matches/domain/types';
import { LAST_PERIOD, PERIOD_DURATION_MS, PERIODS } from './constants';
import {
  createEmptyPeriodMarks,
  EntryMark,
  MatchPeriodEntries,
  PlayerPeriodEntries,
  TeamPeriodEntries,
} from './models';

const ACTION_CODE_ORDER: Record<Action['code'], number> = {
  SWAP_OUT: 0,
  SWAP_IN: 1,
};

function getPeriodStartTime(period: MatchPeriod): number {
  return (period - 1) * PERIOD_DURATION_MS;
}

function createTeamPeriodEntries(team: Team): TeamPeriodEntries {
  return {
    teamId: team.id,
    teamName: team.name,
    players: team.players.map((player) => ({
      playerId: player.id,
      playerName: player.name,
      marks: createEmptyPeriodMarks(),
    })),
  };
}

function sortActions(actions: Action[]): Action[] {
  return [...actions].sort((left, right) => {
    if (left.time !== right.time) {
      return left.time - right.time;
    }

    if (left.period !== right.period) {
      return left.period - right.period;
    }

    const codeOrder = ACTION_CODE_ORDER[left.code] - ACTION_CODE_ORDER[right.code];

    if (codeOrder !== 0) {
      return codeOrder;
    }

    return left.id.localeCompare(right.id);
  });
}

function applyMark(
  playerEntries: PlayerPeriodEntries,
  period: MatchPeriod,
  nextMark: EntryMark,
): void {
  const currentMark = playerEntries.marks[period];

  if (currentMark === 'x') {
    return;
  }

  if (nextMark === 'x') {
    playerEntries.marks[period] = 'x';
    return;
  }

  if (currentMark === null) {
    playerEntries.marks[period] = 'o';
  }
}

function applyActionToPeriod(
  action: Action,
  period: MatchPeriod,
  isPeriodStartAction: boolean,
  activePlayerIds: Set<string>,
  entriesByPlayerId: Map<string, PlayerPeriodEntries>,
): void {
  const playerEntries = entriesByPlayerId.get(action.playerId);

  if (!playerEntries) {
    return;
  }

  if (action.code === 'SWAP_IN') {
    const mark: EntryMark =
      period === LAST_PERIOD || isPeriodStartAction ? 'x' : 'o';

    applyMark(playerEntries, period, mark);
    activePlayerIds.add(action.playerId);
    return;
  }

  if (!activePlayerIds.has(action.playerId)) {
    // Defensive fallback for incomplete event streams.
    applyMark(playerEntries, period, 'x');
  }

  activePlayerIds.delete(action.playerId);
}

export function buildPeriodEntries(matchDetail: MatchDetail): MatchPeriodEntries {
  const homeTeamEntries = createTeamPeriodEntries(matchDetail.homeTeam);
  const awayTeamEntries = createTeamPeriodEntries(matchDetail.awayTeam);

  const entriesByPlayerId = new Map<string, PlayerPeriodEntries>();

  for (const playerEntries of homeTeamEntries.players) {
    entriesByPlayerId.set(playerEntries.playerId, playerEntries);
  }

  for (const playerEntries of awayTeamEntries.players) {
    entriesByPlayerId.set(playerEntries.playerId, playerEntries);
  }

  const activePlayerIds = new Set<string>();
  const sortedActions = sortActions(matchDetail.actions);

  for (const period of PERIODS) {
    const periodStartTime = getPeriodStartTime(period);
    const periodActions = sortedActions.filter((action) => action.period === period);

    const periodStartActions: Action[] = [];
    const inPeriodActions: Action[] = [];

    for (const action of periodActions) {
      if (action.time <= periodStartTime) {
        periodStartActions.push(action);
      } else {
        inPeriodActions.push(action);
      }
    }

    for (const action of periodStartActions) {
      applyActionToPeriod(
        action,
        period,
        true,
        activePlayerIds,
        entriesByPlayerId,
      );
    }

    for (const playerId of activePlayerIds) {
      const playerEntries = entriesByPlayerId.get(playerId);

      if (!playerEntries) {
        continue;
      }

      applyMark(playerEntries, period, 'x');
    }

    for (const action of inPeriodActions) {
      applyActionToPeriod(
        action,
        period,
        false,
        activePlayerIds,
        entriesByPlayerId,
      );
    }
  }

  return {
    homeTeamEntries,
    awayTeamEntries,
  };
}
