import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";
import { chatRequestSchema } from "@/lib/chatbot/validation";
import { getSystemPrompt } from "@/lib/chatbot/system-prompt";

export const runtime = "nodejs";

const windowStore = new Map<string, { count: number; resetAt: number }>();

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
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "The chat request is invalid." }, { status: 400 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  if (!isAllowed(ip)) {
    return Response.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "Rounak AI is not configured yet. Please contact the sales team." },
      { status: 503 }
    );
  }

  try {
    const result = streamText({
      model: openai(process.env.OPENAI_MODEL || "gpt-4o-mini"),
      system: getSystemPrompt(),
      messages: parsed.data.messages,
      maxOutputTokens: 700,
    });

    return result.toTextStreamResponse({
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return Response.json(
      { error: "Rounak AI is temporarily unavailable. Please try again." },
      { status: 502 }
    );
  }
}
