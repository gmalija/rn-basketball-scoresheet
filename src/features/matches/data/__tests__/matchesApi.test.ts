import { getJson } from '../../../../shared/api/httpClient';
import { fetchMatchDetailResponse, fetchMatchListResponse } from '../matchesApi';

jest.mock('../../../../shared/api/httpClient', () => ({
  getJson: jest.fn(),
}));

const mockedGetJson = getJson as jest.MockedFunction<typeof getJson>;

describe('matchesApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requests match list from base endpoint', async () => {
    const payload = [{ id: 'match-1', name: 'Match 1' }];
    mockedGetJson.mockResolvedValueOnce(payload);

    await expect(fetchMatchListResponse()).resolves.toEqual(payload);
    expect(mockedGetJson).toHaveBeenCalledWith(
      'https://matches-test-api.vercel.app/api/match',
    );
  });

  it('requests match detail endpoint using encoded match id', async () => {
    const payload = { id: 'with/slash', name: 'Any' };
    mockedGetJson.mockResolvedValueOnce(payload);

    await expect(fetchMatchDetailResponse('with/slash')).resolves.toEqual(payload);
    expect(mockedGetJson).toHaveBeenCalledWith(
      'https://matches-test-api.vercel.app/api/match/with%2Fslash',
    );
  });
});
