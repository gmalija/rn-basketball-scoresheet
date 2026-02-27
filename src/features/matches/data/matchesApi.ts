import { getJson } from '../../../shared/api/httpClient';

const MATCHES_API_BASE_URL = 'https://matches-test-api.vercel.app/api/match';

export function fetchMatchListResponse(): Promise<unknown> {
  return getJson<unknown>(MATCHES_API_BASE_URL);
}

export function fetchMatchDetailResponse(matchId: string): Promise<unknown> {
  return getJson<unknown>(`${MATCHES_API_BASE_URL}/${encodeURIComponent(matchId)}`);
}
