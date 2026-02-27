import { createMatchDetailFixture } from '../../../../__tests__/fixtures/matches';
import { ApiError } from '../../../../shared/api/apiError';
import { fetchMatchDetailResponse, fetchMatchListResponse } from '../matchesApi';
import { matchesRepository } from '../matchesRepository';

jest.mock('../matchesApi', () => ({
  fetchMatchListResponse: jest.fn(),
  fetchMatchDetailResponse: jest.fn(),
}));

const mockedFetchMatchListResponse = fetchMatchListResponse as jest.MockedFunction<
  typeof fetchMatchListResponse
>;
const mockedFetchMatchDetailResponse = fetchMatchDetailResponse as jest.MockedFunction<
  typeof fetchMatchDetailResponse
>;

describe('matchesRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getMatchList', () => {
    it('returns parsed match list for valid payload', async () => {
      const payload = [{ id: 'match-1', name: 'Match 1' }];
      mockedFetchMatchListResponse.mockResolvedValueOnce(payload);

      await expect(matchesRepository.getMatchList()).resolves.toEqual(payload);
    });

    it('throws ApiError when list response is not an array', async () => {
      mockedFetchMatchListResponse.mockResolvedValueOnce({ id: 'invalid' });

      await expect(matchesRepository.getMatchList()).rejects.toMatchObject({
        name: 'ApiError',
        message: 'Invalid match list response',
      });
    });

    it('throws ApiError when list items are malformed', async () => {
      mockedFetchMatchListResponse.mockResolvedValueOnce([{ id: 'missing-name' }]);

      await expect(matchesRepository.getMatchList()).rejects.toMatchObject({
        name: 'ApiError',
        message: 'Invalid match list response',
      });
    });

    it('propagates upstream API errors', async () => {
      const upstreamError = new ApiError('Network request failed');
      mockedFetchMatchListResponse.mockRejectedValueOnce(upstreamError);

      await expect(matchesRepository.getMatchList()).rejects.toBe(upstreamError);
    });
  });

  describe('getMatchDetail', () => {
    it('returns match detail for valid payload', async () => {
      const payload = createMatchDetailFixture({ id: 'match-99' });
      mockedFetchMatchDetailResponse.mockResolvedValueOnce(payload);

      await expect(matchesRepository.getMatchDetail('match-99')).resolves.toEqual(
        payload,
      );
      expect(mockedFetchMatchDetailResponse).toHaveBeenCalledWith('match-99');
    });

    it('throws ApiError when detail payload is malformed', async () => {
      mockedFetchMatchDetailResponse.mockResolvedValueOnce({
        id: 'match-1',
        name: 'Invalid detail',
      });

      await expect(matchesRepository.getMatchDetail('match-1')).rejects.toMatchObject({
        name: 'ApiError',
        message: 'Invalid match detail response',
      });
    });

    it('propagates upstream errors from detail request', async () => {
      const upstreamError = new ApiError('Request failed with status 500', 500);
      mockedFetchMatchDetailResponse.mockRejectedValueOnce(upstreamError);

      await expect(matchesRepository.getMatchDetail('match-500')).rejects.toBe(
        upstreamError,
      );
    });
  });
});
