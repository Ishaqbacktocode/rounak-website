type GeminiFetchHooks = {
  onResponse: (statusCode: number) => void;
  onRetry: (statusCode: number) => void;
};

const requestTimeoutMs = 20_000;
const maxRetryDelayMs = 750;

function isQuotaFailure(body: string): boolean {
  return /quota|resource_exhausted|daily.?limit|billing|limit exceeded/i.test(body);
}

function getRetryAfterMs(response: Response, body: string): number | undefined {
  const header = response.headers.get("retry-after");
  if (header) {
    const seconds = Number(header);
    if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
    const dateDelay = Date.parse(header) - Date.now();
    if (Number.isFinite(dateDelay)) return Math.max(0, dateDelay);
  }

  const retryDelay = body.match(/"retryDelay"\s*:\s*"([\d.]+)s"/i);
  return retryDelay ? Number(retryDelay[1]) * 1000 : undefined;
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export function createGeminiFetch(hooks: GeminiFetchHooks): typeof fetch {
  return async (input, init) => {
    const requestSignal = init?.signal ?? (input instanceof Request ? input.signal : undefined);
    const timeoutSignal = AbortSignal.timeout(requestTimeoutMs);
    const signal = requestSignal
      ? AbortSignal.any([requestSignal, timeoutSignal])
      : timeoutSignal;
    const canReplayRequest = typeof init?.body === "string" || init?.body == null;
    let response: Response | undefined;

    for (let attempt = 0; attempt <= 1; attempt += 1) {
      const requestInput = input instanceof Request ? input.clone() : input;
      response = await fetch(requestInput, { ...init, signal });
      hooks.onResponse(response.status);

      if (attempt > 0 || !canReplayRequest || signal.aborted) return response;

      const body = response.status === 429 || response.status === 503
        ? await response.clone().text()
        : "";
      const retryAfterMs = getRetryAfterMs(response, body);
      const retryableUnavailable = response.status === 503 && !isQuotaFailure(body);
      const retryableRateLimit =
        response.status === 429 &&
        !isQuotaFailure(body) &&
        retryAfterMs !== undefined &&
        retryAfterMs <= maxRetryDelayMs;

      if (!retryableUnavailable && !retryableRateLimit) return response;

      const retryDelayMs = retryableUnavailable ? 250 : retryAfterMs ?? 0;
      hooks.onRetry(response.status);
      await delay(retryDelayMs);
      if (signal.aborted) return response;
    }

    return response!;
  };
}
