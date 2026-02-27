import { Match, MatchDetail } from '../../features/matches/domain/types';
import {
  MatchesRepository,
  matchesRepository,
} from '../../features/matches/data/matchesRepository';
import { createMatchDetailFixture } from '../../__tests__/fixtures/matches';
import { useAppStore } from '../useAppStore';

jest.mock('../../features/matches/data/matchesRepository', () => ({
  matchesRepository: {
    getMatchList: jest.fn(),
    getMatchDetail: jest.fn(),
  },
}));

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
};

function createDeferred<T>(): Deferred<T> {
  let resolve: (value: T) => void = () => undefined;
  let reject: (reason?: unknown) => void = () => undefined;
  const promise = new Promise<T>((internalResolve, internalReject) => {
    resolve = internalResolve;
    reject = internalReject;
  });

  return {
    promise,
    resolve,
    reject,
  };
}

const mockedMatchesRepository = matchesRepository as jest.Mocked<MatchesRepository>;
const initialState = useAppStore.getState();

describe('useAppStore', () => {
  beforeEach(() => {
    useAppStore.setState(initialState, true);
    jest.clearAllMocks();
  });

  describe('fetchMatchList', () => {
    it('loads and stores match list', async () => {
      const deferred = createDeferred<Match[]>();
      const matchList: Match[] = [{ id: 'match-1', name: 'Game 1' }];

      mockedMatchesRepository.getMatchList.mockReturnValueOnce(deferred.promise);

      const fetchPromise = useAppStore.getState().fetchMatchList();
      expect(useAppStore.getState().isMatchListLoading).toBe(true);
      expect(useAppStore.getState().matchListError).toBeNull();

      deferred.resolve(matchList);
      await fetchPromise;

      expect(useAppStore.getState().matchList).toEqual(matchList);
      expect(useAppStore.getState().isMatchListLoading).toBe(false);
      expect(useAppStore.getState().hasLoadedMatchList).toBe(true);
      expect(mockedMatchesRepository.getMatchList).toHaveBeenCalledTimes(1);
    });

    it('sets error state when list request fails', async () => {
      mockedMatchesRepository.getMatchList.mockRejectedValueOnce(
        new Error('List failed'),
      );

      await useAppStore.getState().fetchMatchList();

      expect(useAppStore.getState().isMatchListLoading).toBe(false);
      expect(useAppStore.getState().hasLoadedMatchList).toBe(true);
      expect(useAppStore.getState().matchListError).toBe('List failed');
    });

    it('skips list request when data is loaded and force is false', async () => {
      useAppStore.setState({
        hasLoadedMatchList: true,
        matchList: [{ id: 'cached', name: 'Cached Game' }],
      });

      await useAppStore.getState().fetchMatchList();

      expect(mockedMatchesRepository.getMatchList).not.toHaveBeenCalled();
    });

    it('forces list request when force is true', async () => {
      const matchList: Match[] = [{ id: 'fresh', name: 'Fresh Game' }];

      useAppStore.setState({
        hasLoadedMatchList: true,
        matchList: [{ id: 'cached', name: 'Cached Game' }],
      });
      mockedMatchesRepository.getMatchList.mockResolvedValueOnce(matchList);

      await useAppStore.getState().fetchMatchList({ force: true });

      expect(mockedMatchesRepository.getMatchList).toHaveBeenCalledTimes(1);
      expect(useAppStore.getState().matchList).toEqual(matchList);
    });

    it('prevents duplicate list requests while loading', async () => {
      const deferred = createDeferred<Match[]>();

      mockedMatchesRepository.getMatchList.mockReturnValueOnce(deferred.promise);

      const firstRequest = useAppStore.getState().fetchMatchList();
      await useAppStore.getState().fetchMatchList();

      expect(mockedMatchesRepository.getMatchList).toHaveBeenCalledTimes(1);

      deferred.resolve([]);
      await firstRequest;
    });
  });

  describe('fetchMatchDetail', () => {
    it('loads and stores match detail by id', async () => {
      const matchId = 'match-1';
      const deferred = createDeferred<MatchDetail>();
      const detail = createMatchDetailFixture({ id: matchId });

      mockedMatchesRepository.getMatchDetail.mockReturnValueOnce(deferred.promise);

      const fetchPromise = useAppStore.getState().fetchMatchDetail(matchId);
      expect(useAppStore.getState().isMatchDetailLoadingById[matchId]).toBe(true);
      expect(useAppStore.getState().matchDetailErrorById[matchId]).toBeNull();

      deferred.resolve(detail);
      await fetchPromise;

      expect(useAppStore.getState().matchDetailById[matchId]).toEqual(detail);
      expect(useAppStore.getState().isMatchDetailLoadingById[matchId]).toBe(false);
      expect(useAppStore.getState().hasLoadedMatchDetailById[matchId]).toBe(true);
      expect(mockedMatchesRepository.getMatchDetail).toHaveBeenCalledWith(matchId);
    });

    it('sets error state when detail request fails', async () => {
      const matchId = 'match-2';

      mockedMatchesRepository.getMatchDetail.mockRejectedValueOnce(
        new Error('Detail failed'),
      );

      await useAppStore.getState().fetchMatchDetail(matchId);

      expect(useAppStore.getState().isMatchDetailLoadingById[matchId]).toBe(false);
      expect(useAppStore.getState().hasLoadedMatchDetailById[matchId]).toBe(true);
      expect(useAppStore.getState().matchDetailErrorById[matchId]).toBe('Detail failed');
    });

    it('skips detail request when cached detail is available and force is false', async () => {
      const matchId = 'match-3';
      const cachedDetail = createMatchDetailFixture({ id: matchId });

      useAppStore.setState({
        matchDetailById: { [matchId]: cachedDetail },
        hasLoadedMatchDetailById: { [matchId]: true },
      });

      await useAppStore.getState().fetchMatchDetail(matchId);

      expect(mockedMatchesRepository.getMatchDetail).not.toHaveBeenCalled();
    });

    it('requests detail when force is true even if cache exists', async () => {
      const matchId = 'match-4';
      const cachedDetail = createMatchDetailFixture({ id: matchId, name: 'Cached' });
      const freshDetail = createMatchDetailFixture({ id: matchId, name: 'Fresh' });

      useAppStore.setState({
        matchDetailById: { [matchId]: cachedDetail },
        hasLoadedMatchDetailById: { [matchId]: true },
      });
      mockedMatchesRepository.getMatchDetail.mockResolvedValueOnce(freshDetail);

      await useAppStore.getState().fetchMatchDetail(matchId, { force: true });

      expect(mockedMatchesRepository.getMatchDetail).toHaveBeenCalledTimes(1);
      expect(useAppStore.getState().matchDetailById[matchId]).toEqual(freshDetail);
    });

    it('requests detail when previous load had no cached payload', async () => {
      const matchId = 'match-5';
      const detail = createMatchDetailFixture({ id: matchId });

      useAppStore.setState({
        hasLoadedMatchDetailById: { [matchId]: true },
        matchDetailById: {},
      });
      mockedMatchesRepository.getMatchDetail.mockResolvedValueOnce(detail);

      await useAppStore.getState().fetchMatchDetail(matchId);

      expect(mockedMatchesRepository.getMatchDetail).toHaveBeenCalledWith(matchId);
      expect(useAppStore.getState().matchDetailById[matchId]).toEqual(detail);
    });

    it('prevents duplicate detail requests while loading', async () => {
      const matchId = 'match-6';
      const deferred = createDeferred<MatchDetail>();

      mockedMatchesRepository.getMatchDetail.mockReturnValueOnce(deferred.promise);

      const firstRequest = useAppStore.getState().fetchMatchDetail(matchId);
      await useAppStore.getState().fetchMatchDetail(matchId);

      expect(mockedMatchesRepository.getMatchDetail).toHaveBeenCalledTimes(1);

      deferred.resolve(createMatchDetailFixture({ id: matchId }));
      await firstRequest;
    });
  });
});
