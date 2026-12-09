import { streamText } from "ai";
import { chatRequestSchema } from "@/lib/chatbot/validation";
import { getSystemPrompt } from "@/lib/chatbot/system-prompt";
import { getChatbotKnowledge } from "@/lib/chatbot/knowledge";
import {
  ChatProviderConfigurationError,
  type ChatProvider,
  getChatModel,
  getChatModelId,
  getChatProvider,
} from "@/lib/chatbot/ai-provider";

export const runtime = "nodejs";

const windowStore = new Map<string, { count: number; resetAt: number }>();
const streamErrorMarker = "\u001e";

function logMetric(
  requestId: string,
  event: string,
  startedAt: number,
  details: Record<string, unknown> = {}
) {
  console.info(
    JSON.stringify({
      component: "rounak-ai",
      requestId,
      event,
      elapsedMs: Math.round(performance.now() - startedAt),
      ...details,
    })
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getErrorDetails(error: unknown) {
  const errorInfo = isRecord(error) ? error : {};
  const statusCode =
    "statusCode" in errorInfo ? Number(errorInfo.statusCode) :
    "status" in errorInfo ? Number(errorInfo.status) :
    undefined;
  let providerError: Record<string, unknown> = {};
  const responseBody =
    "responseBody" in errorInfo && typeof errorInfo.responseBody === "string"
      ? errorInfo.responseBody
      : "";

  if (responseBody) {
    try {
      const parsedBody: unknown = JSON.parse(responseBody);
      if (isRecord(parsedBody) && isRecord(parsedBody.error)) {
        providerError = parsedBody.error;
      }
    } catch {
      providerError = {};
    }
  }

  const rawCode =
    providerError.status ??
    providerError.code ??
    ("code" in errorInfo ? errorInfo.code : undefined);
  const providerCode =
    typeof rawCode === "string" && /^[A-Z0-9_.-]{1,64}$/i.test(rawCode)
      ? rawCode
      : typeof rawCode === "number"
        ? String(rawCode)
        : undefined;
  const message =
    `${error instanceof Error ? error.message : ""} ${responseBody}`;

  return { statusCode, providerCode, message };
}

function isQuotaExceeded(error: unknown): boolean {
  const { statusCode, providerCode, message } = getErrorDetails(error);
  return (
    statusCode === 429 ||
    /quota|resource_exhausted|rate.?limit/i.test(`${providerCode ?? ""} ${message}`)
  );
}

function isAllowed(ip: string): boolean {
  const now = Date.now();
  const entry = windowStore.get(ip);

  if (!entry || entry.resetAt <= now) {
    windowStore.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }

  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: Request) {
  const requestStartedAt = performance.now();
  const requestId = crypto.randomUUID();
  logMetric(requestId, "request_received", requestStartedAt);

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    logMetric(requestId, "request_validation_completed", requestStartedAt, {
      valid: false,
      httpStatusCode: 400,
    });
    return Response.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    logMetric(requestId, "request_validation_completed", requestStartedAt, {
      valid: false,
      httpStatusCode: 400,
    });
    return Response.json({ error: "The chat request is invalid." }, { status: 400 });
  }
  logMetric(requestId, "request_validation_completed", requestStartedAt, {
    valid: true,
    messageCount: parsed.data.messages.length,
  });

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  if (!isAllowed(ip)) {
    logMetric(requestId, "request_rate_limited", requestStartedAt, {
      httpStatusCode: 429,
    });
    return Response.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  const messages = parsed.data.messages.slice(-10);
  const latestUserMessage = [...messages].reverse().find((message) => message.role === "user");
  const knowledgeStartedAt = performance.now();
  const knowledge = getChatbotKnowledge(latestUserMessage?.content ?? "");
  logMetric(requestId, "knowledge_retrieval_completed", requestStartedAt, {
    durationMs: Math.round(performance.now() - knowledgeStartedAt),
    knowledgeChars: knowledge.length,
  });

  const promptStartedAt = performance.now();
  const systemPrompt = getSystemPrompt(knowledge);
  logMetric(requestId, "system_prompt_prepared", requestStartedAt, {
    durationMs: Math.round(performance.now() - promptStartedAt),
    promptChars: systemPrompt.length,
  });

  let provider: ChatProvider | "unknown" = "unknown";
  let model = "unknown";
  let providerStatusCode: number | undefined;
  let providerError: unknown;
  let retryCount = 0;
  let firstTokenMs: number | undefined;
  let inputTokens: number | undefined;
  let outputTokens: number | undefined;

  try {
    const selectedProvider = getChatProvider();
    provider = selectedProvider;
    model = getChatModelId(selectedProvider);
    logMetric(
      requestId,
      provider === "google" ? "gemini_request_initiated" : "provider_request_initiated",
      requestStartedAt,
      {
        provider,
        model,
        messageCount: messages.length,
        toolsUsed: false,
        retryCount,
      }
    );

    const result = streamText({
      model: getChatModel(selectedProvider, {
        onResponse: (statusCode) => {
          providerStatusCode = statusCode;
          logMetric(requestId, "provider_http_response", requestStartedAt, {
            provider,
            model,
            providerHttpStatusCode: statusCode,
            retryCount,
          });
        },
        onRetry: (statusCode) => {
          retryCount += 1;
          logMetric(requestId, "provider_retry", requestStartedAt, {
            provider,
            model,
            providerHttpStatusCode: statusCode,
            retryCount,
          });
        },
      }),
      system: systemPrompt,
      messages,
      maxOutputTokens: 400,
      maxRetries: 0,
      abortSignal: request.signal,
      providerOptions:
        selectedProvider === "google"
          ? { google: { thinkingConfig: { thinkingLevel: "minimal" } } }
          : undefined,
      onChunk: ({ chunk }) => {
        if (chunk.type === "text-delta" && firstTokenMs === undefined) {
          firstTokenMs = Math.round(performance.now() - requestStartedAt);
          logMetric(requestId, "first_token_received", requestStartedAt, {
            provider,
            model,
            firstTokenMs,
            retryCount,
          });
        }
      },
      onFinish: ({ totalUsage }) => {
        inputTokens = totalUsage.inputTokens;
        outputTokens = totalUsage.outputTokens;
      },
      onError: ({ error }) => {
        providerError = error;
        const { statusCode, providerCode } = getErrorDetails(error);
        logMetric(requestId, "provider_error", requestStartedAt, {
          provider,
          model,
          providerHttpStatusCode: statusCode ?? providerStatusCode,
          providerErrorCode: providerCode,
          retryCount,
        });
      },
      onAbort: () => {
        logMetric(requestId, "provider_stream_aborted", requestStartedAt, {
          provider,
          model,
          retryCount,
        });
      },
    });

    const encoder = new TextEncoder();
    const bodyStream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let outputChars = 0;
        let streamError: unknown;
        try {
          for await (const chunk of result.textStream) {
            if (request.signal.aborted) return;
            outputChars += chunk.length;
            controller.enqueue(encoder.encode(chunk));
          }
        } catch (error) {
          streamError = error;
        }

        if (request.signal.aborted) {
          logMetric(requestId, "client_stream_interrupted", requestStartedAt, {
            provider,
            model,
            outputChars,
            retryCount,
          });
          return;
        }

        const failure = streamError ?? providerError;
        if (failure) {
          const { statusCode, providerCode } = getErrorDetails(failure);
          logMetric(requestId, "stream_failed", requestStartedAt, {
            provider,
            model,
            httpStatusCode: 200,
            providerHttpStatusCode: statusCode ?? providerStatusCode,
            providerErrorCode: providerCode,
            firstTokenMs: firstTokenMs ?? null,
            inputTokens: inputTokens ?? null,
            outputTokens: outputTokens ?? null,
            retryCount,
            toolsUsed: false,
          });
          controller.enqueue(
            encoder.encode(
              `${streamErrorMarker}${isQuotaExceeded(failure) ? "Q" : "U"}`
            )
          );
          controller.close();
          return;
        }

        logMetric(requestId, "stream_completed", requestStartedAt, {
          provider,
          model,
          httpStatusCode: 200,
          providerHttpStatusCode: providerStatusCode,
          firstTokenMs: firstTokenMs ?? null,
          inputTokens: inputTokens ?? null,
          outputTokens: outputTokens ?? null,
          retryCount,
          toolsUsed: false,
          outputChars,
        });
        controller.close();
      },
    });

    return new Response(bodyStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof ChatProviderConfigurationError) {
      logMetric(requestId, "provider_configuration_missing", requestStartedAt, {
        httpStatusCode: 503,
        provider,
        model,
      });
      return Response.json(
        { error: "Rounak AI is not configured yet. Please contact the sales team." },
        { status: 503 }
      );
    }

    const { statusCode, providerCode } = getErrorDetails(error);
    logMetric(requestId, "request_failed", requestStartedAt, {
      httpStatusCode: 502,
      provider,
      model,
      providerHttpStatusCode: statusCode,
      providerErrorCode: providerCode,
      retryCount,
    });
    return Response.json(
      { error: "Rounak AI is temporarily unavailable. Please try again." },
      { status: 502 }
    );
  }
}
