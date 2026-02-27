import { ApiError } from './apiError';

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const rawBody = await response.text();

  if (!rawBody.trim()) {
    throw new ApiError('Empty response from server', response.status);
  }

  try {
    return JSON.parse(rawBody) as T;
  } catch {
    throw new ApiError('Invalid JSON response from server', response.status);
  }
}

export async function getJson<T>(url: string): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url);
  } catch {
    throw new ApiError('Network request failed');
  }

  if (!response.ok) {
    throw new ApiError(`Request failed with status ${response.status}`, response.status);
  }

  return parseJsonResponse<T>(response);
}
