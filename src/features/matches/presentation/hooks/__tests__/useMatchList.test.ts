import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useAppStore } from '../../../../../state/useAppStore';
import { useMatchList } from '../useMatchList';

jest.mock('../../../../../state/useAppStore', () => ({
  useAppStore: jest.fn(),
}));

type MatchListStoreSlice = {
  matchList: { id: string; name: string }[];
  isMatchListLoading: boolean;
  hasLoadedMatchList: boolean;
  matchListError: string | null;
  fetchMatchList: jest.Mock;
  clearMatchListError: jest.Mock;
};

const mockedUseAppStore = useAppStore as unknown as jest.Mock;

function mockStore(state: MatchListStoreSlice) {
  mockedUseAppStore.mockImplementation(
    (selector: (value: MatchListStoreSlice) => unknown) => selector(state),
  );
}

describe('useMatchList', () => {
  beforeEach(() => {
    mockedUseAppStore.mockReset();
  });

  it('fetches match list on mount when it has not been loaded', async () => {
    const fetchMatchList = jest.fn().mockResolvedValue(undefined);

    mockStore({
      matchList: [],
      isMatchListLoading: false,
      hasLoadedMatchList: false,
      matchListError: null,
      fetchMatchList,
      clearMatchListError: jest.fn(),
    });

    renderHook(() => useMatchList());

    await waitFor(() => {
      expect(fetchMatchList).toHaveBeenCalledTimes(1);
    });
  });

  it('does not fetch on mount when list is already loaded', async () => {
    const fetchMatchList = jest.fn();

    mockStore({
      matchList: [{ id: 'match-1', name: 'Loaded' }],
      isMatchListLoading: false,
      hasLoadedMatchList: true,
      matchListError: null,
      fetchMatchList,
      clearMatchListError: jest.fn(),
    });

    renderHook(() => useMatchList());

    await waitFor(() => {
      expect(fetchMatchList).not.toHaveBeenCalled();
    });
  });

  it('does not fetch on mount when request is already loading', async () => {
    const fetchMatchList = jest.fn();

    mockStore({
      matchList: [],
      isMatchListLoading: true,
      hasLoadedMatchList: false,
      matchListError: null,
      fetchMatchList,
      clearMatchListError: jest.fn(),
    });

    renderHook(() => useMatchList());

    await waitFor(() => {
      expect(fetchMatchList).not.toHaveBeenCalled();
    });
  });

  it('returns loading and refreshing states based on list size', () => {
    mockStore({
      matchList: [],
      isMatchListLoading: true,
      hasLoadedMatchList: false,
      matchListError: null,
      fetchMatchList: jest.fn(),
      clearMatchListError: jest.fn(),
    });

    const { result, rerender } = renderHook(() => useMatchList());

    expect(result.current.isLoading).toBe(true);
    expect(result.current.isRefreshing).toBe(false);

    mockStore({
      matchList: [{ id: 'match-1', name: 'Loaded' }],
      isMatchListLoading: true,
      hasLoadedMatchList: false,
      matchListError: null,
      fetchMatchList: jest.fn(),
      clearMatchListError: jest.fn(),
    });
    rerender({});

    expect(result.current.isLoading).toBe(false);
    expect(result.current.isRefreshing).toBe(true);
  });

  it('retries by clearing error and forcing a new fetch', () => {
    const clearMatchListError = jest.fn();
    const fetchMatchList = jest.fn().mockResolvedValue(undefined);

    mockStore({
      matchList: [],
      isMatchListLoading: false,
      hasLoadedMatchList: false,
      matchListError: 'Any error',
      fetchMatchList,
      clearMatchListError,
    });

    const { result } = renderHook(() => useMatchList());

    act(() => {
      result.current.retry();
    });

    expect(clearMatchListError).toHaveBeenCalledTimes(1);
    expect(fetchMatchList).toHaveBeenCalledWith({ force: true });
  });
});
