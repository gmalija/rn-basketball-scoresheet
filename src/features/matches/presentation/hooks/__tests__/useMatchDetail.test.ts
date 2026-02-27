import { act, renderHook, waitFor } from '@testing-library/react-native';

import { createMatchDetailFixture } from '../../../../../__tests__/fixtures/matches';
import { useAppStore } from '../../../../../state/useAppStore';
import { useMatchDetail } from '../useMatchDetail';

jest.mock('../../../../../state/useAppStore', () => ({
  useAppStore: jest.fn(),
}));

type MatchDetailStoreSlice = {
  matchDetailById: Record<
    string,
    ReturnType<typeof createMatchDetailFixture> | undefined
  >;
  isMatchDetailLoadingById: Record<string, boolean | undefined>;
  hasLoadedMatchDetailById: Record<string, boolean | undefined>;
  matchDetailErrorById: Record<string, string | null | undefined>;
  fetchMatchDetail: jest.Mock;
  clearMatchDetailError: jest.Mock;
};

const mockedUseAppStore = useAppStore as unknown as jest.Mock;

function mockStore(state: MatchDetailStoreSlice) {
  mockedUseAppStore.mockImplementation(
    (selector: (value: MatchDetailStoreSlice) => unknown) => selector(state),
  );
}

describe('useMatchDetail', () => {
  beforeEach(() => {
    mockedUseAppStore.mockReset();
  });

  it('fetches detail on mount when match is not loaded and not loading', async () => {
    const fetchMatchDetail = jest.fn().mockResolvedValue(undefined);

    mockStore({
      matchDetailById: {},
      isMatchDetailLoadingById: {},
      hasLoadedMatchDetailById: {},
      matchDetailErrorById: {},
      fetchMatchDetail,
      clearMatchDetailError: jest.fn(),
    });

    renderHook(() => useMatchDetail('match-1'));

    await waitFor(() => {
      expect(fetchMatchDetail).toHaveBeenCalledWith('match-1');
    });
  });

  it('does not fetch detail on mount when matchId is empty', async () => {
    const fetchMatchDetail = jest.fn();

    mockStore({
      matchDetailById: {},
      isMatchDetailLoadingById: {},
      hasLoadedMatchDetailById: {},
      matchDetailErrorById: {},
      fetchMatchDetail,
      clearMatchDetailError: jest.fn(),
    });

    renderHook(() => useMatchDetail(''));

    await waitFor(() => {
      expect(fetchMatchDetail).not.toHaveBeenCalled();
    });
  });

  it('does not fetch detail on mount when data is already loaded', async () => {
    const matchId = 'match-2';
    const fetchMatchDetail = jest.fn();

    mockStore({
      matchDetailById: { [matchId]: createMatchDetailFixture({ id: matchId }) },
      isMatchDetailLoadingById: { [matchId]: false },
      hasLoadedMatchDetailById: { [matchId]: true },
      matchDetailErrorById: {},
      fetchMatchDetail,
      clearMatchDetailError: jest.fn(),
    });

    renderHook(() => useMatchDetail(matchId));

    await waitFor(() => {
      expect(fetchMatchDetail).not.toHaveBeenCalled();
    });
  });

  it('returns loading and refreshing states based on cached detail', () => {
    const matchId = 'match-3';

    mockStore({
      matchDetailById: {},
      isMatchDetailLoadingById: { [matchId]: true },
      hasLoadedMatchDetailById: {},
      matchDetailErrorById: {},
      fetchMatchDetail: jest.fn(),
      clearMatchDetailError: jest.fn(),
    });

    const { result, rerender } = renderHook(() => useMatchDetail(matchId));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.isRefreshing).toBe(false);

    mockStore({
      matchDetailById: { [matchId]: createMatchDetailFixture({ id: matchId }) },
      isMatchDetailLoadingById: { [matchId]: true },
      hasLoadedMatchDetailById: { [matchId]: false },
      matchDetailErrorById: {},
      fetchMatchDetail: jest.fn(),
      clearMatchDetailError: jest.fn(),
    });
    rerender({});

    expect(result.current.isLoading).toBe(false);
    expect(result.current.isRefreshing).toBe(true);
  });

  it('retries by clearing error and forcing detail refetch', () => {
    const matchId = 'match-4';
    const clearMatchDetailError = jest.fn();
    const fetchMatchDetail = jest.fn().mockResolvedValue(undefined);

    mockStore({
      matchDetailById: {},
      isMatchDetailLoadingById: {},
      hasLoadedMatchDetailById: {},
      matchDetailErrorById: { [matchId]: 'Any error' },
      fetchMatchDetail,
      clearMatchDetailError,
    });

    const { result } = renderHook(() => useMatchDetail(matchId));

    act(() => {
      result.current.retry();
    });

    expect(clearMatchDetailError).toHaveBeenCalledWith(matchId);
    expect(fetchMatchDetail).toHaveBeenCalledWith(matchId, { force: true });
  });

  it('does not retry when matchId is empty', () => {
    const clearMatchDetailError = jest.fn();
    const fetchMatchDetail = jest.fn();

    mockStore({
      matchDetailById: {},
      isMatchDetailLoadingById: {},
      hasLoadedMatchDetailById: {},
      matchDetailErrorById: {},
      fetchMatchDetail,
      clearMatchDetailError,
    });

    const { result } = renderHook(() => useMatchDetail(''));

    act(() => {
      result.current.retry();
    });

    expect(clearMatchDetailError).not.toHaveBeenCalled();
    expect(fetchMatchDetail).not.toHaveBeenCalled();
  });
});
