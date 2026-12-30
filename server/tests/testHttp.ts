const DEFAULT_TRUSTED_ORIGIN = "http://localhost:3000";

/**
 * Wraps fetch for integration tests that exercise non-CSRF API flows,
 * attaching a trusted Origin header to state-changing requests unless the test
 * explicitly supplies Origin or Referer.
 */
export async function trustedFetch(
  input: string | URL | Request,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  const method = (init.method ?? "GET").toUpperCase();

  if (
    method !== "GET" &&
    method !== "HEAD" &&
    method !== "OPTIONS" &&
    !headers.has("Origin") &&
    !headers.has("Referer")
  ) {
    headers.set("Origin", DEFAULT_TRUSTED_ORIGIN);
  }

  return fetch(input, { ...init, headers });
}
