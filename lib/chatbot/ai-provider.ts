import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";
import { createGeminiFetch } from "@/lib/chatbot/gemini-fetch";

export type ChatProvider = "google" | "openai" | "groq";

const defaultModels: Record<ChatProvider, string> = {
  google: "gemini-3.5-flash-lite",
  openai: "gpt-4o-mini",
  groq: "llama-3.3-70b-versatile",
};

export class ChatProviderConfigurationError extends Error {
  constructor() {
    super("The selected AI provider is not configured.");
    this.name = "ChatProviderConfigurationError";
  }
}

export type ChatProviderHooks = {
  onResponse: (statusCode: number) => void;
  onRetry: (statusCode: number) => void;
};

export function getChatProvider(): ChatProvider {
  const provider = process.env.AI_PROVIDER || "google";
  if (provider === "google" || provider === "openai" || provider === "groq") {
    return provider;
  }
  throw new ChatProviderConfigurationError();
}

export function getChatModelId(provider: ChatProvider): string {
  return process.env.AI_MODEL || defaultModels[provider];
}

export function getChatModel(
  provider: ChatProvider = getChatProvider(),
  hooks: ChatProviderHooks = { onResponse: () => undefined, onRetry: () => undefined }
): LanguageModel {
  const model = getChatModelId(provider);

  if (provider === "google") {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new ChatProviderConfigurationError();
    return createGoogleGenerativeAI({
      apiKey,
      fetch: createGeminiFetch(hooks),
    }).chat(model);
  }

  if (provider === "openai") {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new ChatProviderConfigurationError();
    return createOpenAI({ apiKey }).chat(model);
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new ChatProviderConfigurationError();
  return createOpenAI({
    apiKey,
    baseURL: "https://api.groq.com/openai/v1",
    name: "groq",
  }).chat(model);
}
