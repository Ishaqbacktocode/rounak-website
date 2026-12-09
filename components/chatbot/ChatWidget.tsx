"use client";

import { useRef, useState } from "react";
import { Bot, ExternalLink, Loader2, RotateCcw, Send, X } from "lucide-react";
import { getWhatsAppLink } from "@/lib/site";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const streamErrorMarker = "\u001e";
const streamErrors = {
  quota: "Rounak AI has reached its current usage limit. Please try again later or contact our team.",
  unavailable: "Rounak AI is temporarily unavailable. Please try again or contact our team.",
};

const welcome =
  "Hello! Welcome to Rounak Computers.\n\nI'm Rounak AI, your business IT assistant.\n\nI can help you explore our products, IT services, cloud solutions, security solutions, and technical support.\n\nHow can I assist you today?";

const quickActions = [
  "Explore Products",
  "IT Services",
  "Microsoft 365 & Azure",
  "Cloud Solutions",
  "IT Support",
  "Request a Quotation",
  "Speak to Our Team",
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "assistant", content: welcome },
  ]);
  const [loading, setLoading] = useState(false);
  const [waitingForFirstToken, setWaitingForFirstToken] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const firstChunkReceivedRef = useRef(false);
  const pendingTextRef = useRef("");

  function scrollToBottom() {
    requestAnimationFrame(() =>
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
    );
  }

  async function sendMessage(text: string, retry = false) {
    const content = text.trim();
    if (!content || loading) return;

    const lastUserIndex = retry
      ? messages.findLastIndex((message) => message.role === "user")
      : -1;
    if (retry && lastUserIndex < 0) return;

    const nextMessages: ChatMessage[] = retry
      ? messages.slice(0, lastUserIndex + 1)
      : [...messages, { id: crypto.randomUUID(), role: "user", content }];
    setMessages(nextMessages);
    if (!retry) setInput("");
    setError("");
    setLoading(true);
    setWaitingForFirstToken(true);
    firstChunkReceivedRef.current = false;
    pendingTextRef.current = "";
    scrollToBottom();

    const assistantId = crypto.randomUUID();
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages
            .filter((message) => message.id !== "welcome")
            .map(({ role, content }) => ({ role, content })),
        }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error || "Rounak AI is temporarily unavailable.");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("Streaming is unavailable.");

      setMessages((current) => [
        ...current,
        { id: assistantId, role: "assistant", content: "" },
      ]);

      const decoder = new TextDecoder();
      function appendVisibleText(delta: string) {
        if (!delta) return;
        if (!firstChunkReceivedRef.current) {
          firstChunkReceivedRef.current = true;
          setWaitingForFirstToken(false);
        }
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId
              ? { ...message, content: message.content + delta }
              : message
          )
        );
        scrollToBottom();
      }

      function appendDelta(delta: string, flush = false) {
        const combined = pendingTextRef.current + delta;
        const errorIndex = combined.indexOf(streamErrorMarker);

        if (errorIndex >= 0) {
          appendVisibleText(combined.slice(0, errorIndex));
          pendingTextRef.current = combined.slice(errorIndex);
          if (flush) {
            const errorCode = pendingTextRef.current.slice(streamErrorMarker.length);
            setError(
              errorCode === "Q" ? streamErrors.quota : streamErrors.unavailable
            );
            setMessages((current) =>
              current.filter(
                (message) => message.id !== assistantId || message.content.length > 0
              )
            );
            pendingTextRef.current = "";
          }
          return;
        }

        const visibleLength = flush
          ? combined.length
          : Math.max(0, combined.length - streamErrorMarker.length + 1);
        appendVisibleText(combined.slice(0, visibleLength));
        pendingTextRef.current = combined.slice(visibleLength);
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          appendDelta(decoder.decode(), true);
          break;
        }
        appendDelta(decoder.decode(value, { stream: true }));
      }
    } catch (caught) {
      setMessages((current) =>
        current.filter(
          (message) => message.id !== assistantId || message.content.length > 0
        )
      );
      setError(
        caught instanceof Error
          ? caught.message
          : "Rounak AI could not complete that response. Please retry."
      );
    } finally {
      setLoading(false);
      setWaitingForFirstToken(false);
      scrollToBottom();
    }
  }

  function clearConversation() {
    setMessages([{ id: "welcome", role: "assistant", content: welcome }]);
    setError("");
  }

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="Rounak AI chat"
          className="fixed inset-0 z-[60] flex flex-col border-foreground/10 bg-card shadow-2xl sm:inset-auto sm:bottom-24 sm:right-5 sm:h-[min(680px,calc(100vh-7rem))] sm:w-[390px] sm:rounded-3xl sm:border"
        >
          <header className="flex items-center gap-3 border-b border-foreground/10 px-4 py-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-[var(--brand)] text-white">
              <Bot className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Rounak AI</p>
              <p className="text-xs text-muted-foreground">Your Business IT Assistant</p>
            </div>
            <button
              type="button"
              onClick={clearConversation}
              className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Clear conversation"
            >
              <RotateCcw className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Close chat"
            >
              <X className="size-5" />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      message.role === "user"
                        ? "rounded-br-md bg-[var(--brand)] text-white"
                        : "rounded-bl-md border border-foreground/10 bg-muted"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {loading && waitingForFirstToken && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-foreground/10 bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    Rounak AI is typing
                  </div>
                </div>
              )}
            </div>

            {messages.length === 1 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {quickActions.map((action) => (
                  <button
                    key={action}
                    type="button"
                    onClick={() => sendMessage(action)}
                    className="rounded-full border border-foreground/10 bg-background px-3 py-2 text-xs font-medium transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
                  >
                    {action}
                  </button>
                ))}
              </div>
            )}

            {error && (
              <div className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm">
                <p>{error}</p>
                <button
                  type="button"
                  onClick={() => {
                    const lastUser = [...messages].reverse().find((message) => message.role === "user");
                    if (lastUser) void sendMessage(lastUser.content, true);
                  }}
                  className="mt-2 font-medium text-destructive underline"
                >
                  Retry
                </button>
              </div>
            )}
          </div>

          <div className="border-t border-foreground/10 p-3 pb-[calc(.75rem+env(safe-area-inset-bottom))]">
            <div className="mb-2 flex justify-between text-xs text-muted-foreground">
              <a
                href={getWhatsAppLink("Hello Rounak Computers, I'd like help from Rounak AI.")}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 hover:text-foreground"
              >
                WhatsApp <ExternalLink className="size-3" />
              </a>
              <span>Private chat</span>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage(input);
              }}
              className="flex gap-2"
            >
              <label htmlFor="rounak-ai-message" className="sr-only">
                Message Rounak AI
              </label>
              <input
                id="rounak-ai-message"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask Rounak AI..."
                maxLength={4000}
                className="h-11 min-w-0 flex-1 rounded-full border border-input bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-ring/50"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-white disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="size-4" />
              </button>
            </form>
            <p className="mt-2 text-center text-[10px] text-muted-foreground">
              Do not share passwords or authentication codes.
            </p>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-50 flex h-12 items-center gap-2 rounded-full bg-[var(--brand)] px-4 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03] sm:bottom-[5.25rem] sm:right-5"
        aria-label={open ? "Close Rounak AI" : "Open Rounak AI"}
        aria-expanded={open}
      >
        {open ? <X className="size-5" /> : <Bot className="size-5" />}
        <span className="hidden sm:inline">{open ? "Close" : "Rounak AI"}</span>
      </button>
    </>
  );
}
