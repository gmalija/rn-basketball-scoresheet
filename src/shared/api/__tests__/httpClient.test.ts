import { ApiError } from '../apiError';
import { getJson } from '../httpClient';

describe('httpClient.getJson', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  it('returns parsed JSON for successful responses', async () => {
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 'match-1', name: 'Match 1' }), {
        status: 200,
      }),
    );

    await expect(
      getJson<{ id: string; name: string }>('https://example.com'),
    ).resolves.toEqual({
      id: 'match-1',
      name: 'Match 1',
    });
    expect(fetchMock).toHaveBeenCalledWith('https://example.com');
  });

  it('throws ApiError when network request fails', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('Network down'));

    await expect(getJson('https://example.com')).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Network request failed',
    });
  });

  it('throws ApiError with status when response is not ok', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response('Server error', {
        status: 500,
      }),
    );

    await expect(getJson('https://example.com')).rejects.toEqual(
      new ApiError('Request failed with status 500', 500),
    );
  });

  it('throws ApiError for empty response body', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response('   ', {
        status: 200,
      }),
    );

    await expect(getJson('https://example.com')).rejects.toEqual(
      new ApiError('Empty response from server', 200),
    );
  });

  it('throws ApiError for invalid JSON body', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response('{invalid-json}', {
        status: 200,
      }),
    );

    await expect(getJson('https://example.com')).rejects.toEqual(
      new ApiError('Invalid JSON response from server', 200),
    );
  });
});
