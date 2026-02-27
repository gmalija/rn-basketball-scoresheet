import { fireEvent, screen } from '@testing-library/react-native';

import { useAppStore } from '../../../../../state/useAppStore';
import { renderWithProviders } from '../../../../../__tests__/utils/render';
import { useMatchList } from '../../hooks/useMatchList';
import { MatchListScreen } from '../MatchListScreen';

jest.mock('../../hooks/useMatchList');
jest.mock('../../../../../state/useAppStore');

const mockedUseMatchList = useMatchList as jest.MockedFunction<typeof useMatchList>;
const mockedUseAppStore = useAppStore as unknown as jest.Mock;

function renderScreen(navigate = jest.fn()) {
  return renderWithProviders(
    <MatchListScreen
      navigation={{ navigate } as never}
      route={{ key: 'match-list', name: 'MatchList' } as never}
    />,
  );
}

describe('MatchListScreen', () => {
  beforeEach(() => {
    mockedUseMatchList.mockReset();
    mockedUseAppStore.mockReset();
  });

  it('renders loading state', () => {
    mockedUseMatchList.mockReturnValue({
      matchList: [],
      isLoading: true,
      isRefreshing: false,
      error: null,
      retry: jest.fn(),
    });
    mockedUseAppStore.mockImplementation((selector) =>
      selector({
        setSelectedMatchId: jest.fn(),
      }),
    );

    renderScreen();

    expect(screen.getByText('matchList.loadingTitle')).toBeTruthy();
    expect(screen.getByText('matchList.loadingMessage')).toBeTruthy();
  });

  it('renders matches and navigates to detail when item is pressed', () => {
    const setSelectedMatchId = jest.fn();
    const navigate = jest.fn();

    mockedUseMatchList.mockReturnValue({
      matchList: [{ id: 'match-42', name: 'Quarter Final' }],
      isLoading: false,
      isRefreshing: false,
      error: null,
      retry: jest.fn(),
    });
    mockedUseAppStore.mockImplementation((selector) =>
      selector({
        setSelectedMatchId,
      }),
    );

    renderScreen(navigate);

    fireEvent.press(screen.getByText('Quarter Final'));

    expect(setSelectedMatchId).toHaveBeenCalledWith('match-42');
    expect(navigate).toHaveBeenCalledWith('MatchDetail', { matchId: 'match-42' });
  });

  it('renders error state and retries', () => {
    const retry = jest.fn();

    mockedUseMatchList.mockReturnValue({
      matchList: [],
      isLoading: false,
      isRefreshing: false,
      error: 'Network error',
      retry,
    });
    mockedUseAppStore.mockImplementation((selector) =>
      selector({
        setSelectedMatchId: jest.fn(),
      }),
    );

    renderScreen();

    expect(screen.getByText('matchList.errorTitle')).toBeTruthy();
    fireEvent.press(screen.getByText('stateView.retry'));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('renders empty state when there are no matches', () => {
    mockedUseMatchList.mockReturnValue({
      matchList: [],
      isLoading: false,
      isRefreshing: false,
      error: null,
      retry: jest.fn(),
    });
    mockedUseAppStore.mockImplementation((selector) =>
      selector({
        setSelectedMatchId: jest.fn(),
      }),
    );

    renderScreen();

    expect(screen.getByText('matchList.emptyTitle')).toBeTruthy();
    expect(screen.getByText('matchList.emptyMessage')).toBeTruthy();
  });
});
