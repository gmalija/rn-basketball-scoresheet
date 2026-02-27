import { fireEvent, screen } from '@testing-library/react-native';

import {
  HOME_PLAYER_IDS,
  createActionFixture,
  createMatchDetailFixture,
} from '../../../../../__tests__/fixtures/matches';
import { renderWithProviders } from '../../../../../__tests__/utils/render';
import { useMatchDetail } from '../../hooks/useMatchDetail';
import { MatchDetailScreen } from '../MatchDetailScreen';

jest.mock('../../hooks/useMatchDetail');

const mockedUseMatchDetail = useMatchDetail as jest.MockedFunction<typeof useMatchDetail>;

function renderScreen(setOptions = jest.fn()) {
  return renderWithProviders(
    <MatchDetailScreen
      navigation={{ setOptions } as never}
      route={
        {
          key: 'match-detail',
          name: 'MatchDetail',
          params: { matchId: 'match-1' },
        } as never
      }
    />,
  );
}

describe('MatchDetailScreen', () => {
  beforeEach(() => {
    mockedUseMatchDetail.mockReset();
  });

  it('renders loading state', () => {
    mockedUseMatchDetail.mockReturnValue({
      matchDetail: undefined,
      isLoading: true,
      isRefreshing: false,
      error: null,
      retry: jest.fn(),
    });

    renderScreen();

    expect(screen.getByText('matchDetail.loadingTitle')).toBeTruthy();
    expect(screen.getByText('matchDetail.loadingMessage')).toBeTruthy();
  });

  it('renders detail summary and scoresheet marks', () => {
    const setOptions = jest.fn();
    const matchDetail = createMatchDetailFixture({
      name: 'Final Game',
      actions: [
        createActionFixture({
          id: 'action-1',
          playerId: HOME_PLAYER_IDS.starter,
          code: 'SWAP_IN',
          period: 1,
          time: 0,
        }),
        createActionFixture({
          id: 'action-2',
          playerId: HOME_PLAYER_IDS.bench,
          code: 'SWAP_IN',
          period: 1,
          time: 30_000,
        }),
      ],
    });

    mockedUseMatchDetail.mockReturnValue({
      matchDetail,
      isLoading: false,
      isRefreshing: false,
      error: null,
      retry: jest.fn(),
    });

    renderScreen(setOptions);

    expect(setOptions).toHaveBeenCalledWith({ title: 'Final Game' });
    expect(
      screen.getByText(
        `${matchDetail.homeTeam.name} vs ${matchDetail.awayTeam.name}`,
      ),
    ).toBeTruthy();
    expect(screen.getAllByText('x').length).toBeGreaterThan(0);
    expect(screen.getAllByText('o').length).toBeGreaterThan(0);
  });

  it('renders error state and retries', () => {
    const retry = jest.fn();

    mockedUseMatchDetail.mockReturnValue({
      matchDetail: undefined,
      isLoading: false,
      isRefreshing: false,
      error: 'Network error',
      retry,
    });

    renderScreen();

    expect(screen.getByText('matchDetail.errorTitle')).toBeTruthy();
    fireEvent.press(screen.getByText('stateView.retry'));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('renders empty state when match detail is unavailable', () => {
    mockedUseMatchDetail.mockReturnValue({
      matchDetail: undefined,
      isLoading: false,
      isRefreshing: false,
      error: null,
      retry: jest.fn(),
    });

    renderScreen();

    expect(screen.getByText('matchDetail.emptyTitle')).toBeTruthy();
    expect(screen.getByText('matchDetail.emptyMessage')).toBeTruthy();
  });

  it('renders refresh error when cached detail exists and retries', () => {
    const retry = jest.fn();
    const matchDetail = createMatchDetailFixture({ id: 'match-1' });

    mockedUseMatchDetail.mockReturnValue({
      matchDetail,
      isLoading: false,
      isRefreshing: false,
      error: 'Refresh failed',
      retry,
    });

    renderScreen();

    expect(screen.getByText('matchDetail.refreshErrorTitle')).toBeTruthy();
    fireEvent.press(screen.getByText('stateView.retry'));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('switches table content when away tab is selected', () => {
    const matchDetail = createMatchDetailFixture({ id: 'match-1' });

    mockedUseMatchDetail.mockReturnValue({
      matchDetail,
      isLoading: false,
      isRefreshing: false,
      error: null,
      retry: jest.fn(),
    });

    renderScreen();

    expect(screen.getByText('Home Starter')).toBeTruthy();
    expect(screen.queryByText('Away Starter')).toBeNull();

    fireEvent.press(screen.getByText('entries.away'));

    expect(screen.getByText('Away Starter')).toBeTruthy();
  });
});
