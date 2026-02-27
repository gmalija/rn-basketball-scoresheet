import { buildPeriodEntries } from '../buildPeriodEntries';
import { MatchPeriodEntries, PeriodEntryMarks } from '../models';
import {
  AWAY_PLAYER_IDS,
  HOME_PLAYER_IDS,
  createActionFixture,
  createMatchDetailFixture,
} from '../../../../__tests__/fixtures/matches';

function getPlayerMarks(
  periodEntries: MatchPeriodEntries,
  teamSide: 'home' | 'away',
  playerId: string,
): PeriodEntryMarks {
  const teamEntries =
    teamSide === 'home'
      ? periodEntries.homeTeamEntries
      : periodEntries.awayTeamEntries;
  const playerEntries = teamEntries.players.find((player) => player.playerId === playerId);

  if (!playerEntries) {
    throw new Error(`Player not found in test fixture: ${playerId}`);
  }

  return playerEntries.marks;
}

describe('buildPeriodEntries', () => {
  it('builds correct marks with unsorted actions', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'a3',
          playerId: HOME_PLAYER_IDS.bench,
          code: 'SWAP_IN',
          period: 1,
          time: 120_000,
        }),
        createActionFixture({
          id: 'a1',
          playerId: HOME_PLAYER_IDS.starter,
          code: 'SWAP_IN',
          period: 1,
          time: 0,
        }),
        createActionFixture({
          id: 'a2',
          playerId: HOME_PLAYER_IDS.starter,
          code: 'SWAP_OUT',
          period: 1,
          time: 120_000,
        }),
      ],
    });

    const result = buildPeriodEntries(matchDetail);
    const starterMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.starter);
    const benchMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.bench);

    expect(starterMarks[1]).toBe('x');
    expect(benchMarks[1]).toBe('o');
  });

  it('marks period start entries with x', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'b1',
          playerId: HOME_PLAYER_IDS.starter,
          code: 'SWAP_IN',
          period: 2,
          time: 600_000,
        }),
      ],
    });

    const result = buildPeriodEntries(matchDetail);
    const starterMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.starter);

    expect(starterMarks[2]).toBe('x');
  });

  it('marks in-period swap in with o when player was not marked yet', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'c1',
          playerId: HOME_PLAYER_IDS.bench,
          code: 'SWAP_IN',
          period: 1,
          time: 30_000,
        }),
      ],
    });

    const result = buildPeriodEntries(matchDetail);
    const benchMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.bench);

    expect(benchMarks[1]).toBe('o');
  });

  it('does not overwrite an existing mark inside the same period', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'd1',
          playerId: HOME_PLAYER_IDS.starter,
          code: 'SWAP_IN',
          period: 1,
          time: 0,
        }),
        createActionFixture({
          id: 'd2',
          playerId: HOME_PLAYER_IDS.starter,
          code: 'SWAP_IN',
          period: 1,
          time: 45_000,
        }),
        createActionFixture({
          id: 'd3',
          playerId: HOME_PLAYER_IDS.bench,
          code: 'SWAP_IN',
          period: 1,
          time: 20_000,
        }),
        createActionFixture({
          id: 'd4',
          playerId: HOME_PLAYER_IDS.bench,
          code: 'SWAP_IN',
          period: 1,
          time: 50_000,
        }),
      ],
    });

    const result = buildPeriodEntries(matchDetail);
    const starterMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.starter);
    const benchMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.bench);

    expect(starterMarks[1]).toBe('x');
    expect(benchMarks[1]).toBe('o');
  });

  it('marks carry-over players across subsequent periods', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'e1',
          playerId: HOME_PLAYER_IDS.starter,
          code: 'SWAP_IN',
          period: 2,
          time: 600_000,
        }),
      ],
    });

    const result = buildPeriodEntries(matchDetail);
    const starterMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.starter);

    expect(starterMarks[1]).toBeNull();
    expect(starterMarks[2]).toBe('x');
    expect(starterMarks[3]).toBe('x');
    expect(starterMarks[4]).toBe('x');
  });

  it('marks all period 4 entries with x even for in-period substitutions', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'f1',
          playerId: HOME_PLAYER_IDS.bench,
          code: 'SWAP_IN',
          period: 4,
          time: 1_810_000,
        }),
      ],
    });

    const result = buildPeriodEntries(matchDetail);
    const benchMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.bench);

    expect(benchMarks[4]).toBe('x');
  });

  it('handles incomplete action sequences without throwing', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'g1',
          playerId: HOME_PLAYER_IDS.reserve,
          code: 'SWAP_OUT',
          period: 1,
          time: 15_000,
        }),
      ],
    });

    expect(() => buildPeriodEntries(matchDetail)).not.toThrow();
    const result = buildPeriodEntries(matchDetail);
    const reserveMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.reserve);

    expect(reserveMarks[1]).toBe('x');
  });

  it('keeps home and away marks separated', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'h1',
          playerId: AWAY_PLAYER_IDS.starter,
          code: 'SWAP_IN',
          period: 1,
          time: 0,
        }),
      ],
    });

    const result = buildPeriodEntries(matchDetail);
    const homeStarterMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.starter);
    const awayStarterMarks = getPlayerMarks(result, 'away', AWAY_PLAYER_IDS.starter);

    expect(homeStarterMarks[1]).toBeNull();
    expect(awayStarterMarks[1]).toBe('x');
  });

  it('returns empty marks when match has no actions', () => {
    const matchDetail = createMatchDetailFixture();

    const result = buildPeriodEntries(matchDetail);

    for (const playerEntries of result.homeTeamEntries.players) {
      expect(playerEntries.marks).toEqual({
        1: null,
        2: null,
        3: null,
        4: null,
      });
    }

    for (const playerEntries of result.awayTeamEntries.players) {
      expect(playerEntries.marks).toEqual({
        1: null,
        2: null,
        3: null,
        4: null,
      });
    }
  });

  it('leaves players that never enter without marks', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'j1',
          playerId: HOME_PLAYER_IDS.starter,
          code: 'SWAP_IN',
          period: 1,
          time: 0,
        }),
      ],
    });

    const result = buildPeriodEntries(matchDetail);
    const neverEnteredMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.reserve);

    expect(neverEnteredMarks).toEqual({
      1: null,
      2: null,
      3: null,
      4: null,
    });
  });

  it('ignores actions for players that are not in match rosters', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'k1',
          playerId: 'unknown-player',
          code: 'SWAP_IN',
          period: 1,
          time: 0,
        }),
      ],
    });

    expect(() => buildPeriodEntries(matchDetail)).not.toThrow();

    const result = buildPeriodEntries(matchDetail);
    const starterMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.starter);
    const awayStarterMarks = getPlayerMarks(result, 'away', AWAY_PLAYER_IDS.starter);

    expect(starterMarks[1]).toBeNull();
    expect(awayStarterMarks[1]).toBeNull();
  });

  it('processes same timestamp ties deterministically using SWAP_OUT before SWAP_IN', () => {
    const matchDetail = createMatchDetailFixture({
      actions: [
        createActionFixture({
          id: 'l2',
          playerId: HOME_PLAYER_IDS.starter,
          code: 'SWAP_IN',
          period: 1,
          time: 120_000,
        }),
        createActionFixture({
          id: 'l1',
          playerId: HOME_PLAYER_IDS.starter,
          code: 'SWAP_OUT',
          period: 1,
          time: 120_000,
        }),
      ],
    });

    const result = buildPeriodEntries(matchDetail);
    const starterMarks = getPlayerMarks(result, 'home', HOME_PLAYER_IDS.starter);

    expect(starterMarks[1]).toBe('x');
  });
});
