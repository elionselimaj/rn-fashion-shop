import { ApiError } from './Api';

const SERVER_URL =
  process.env.EXPO_PUBLIC_SERVER_URL ?? 'http://localhost:4242';

/** A request to the /server of this repo, which holds the secret keys. */
export const postToServer = async (
  path: string,
  body: unknown,
  signal?: AbortSignal,
) => {
  const response = await fetch(`${SERVER_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) throw new ApiError(response.status, path);
  return response;
};
