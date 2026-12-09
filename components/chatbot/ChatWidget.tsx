"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Bot, X } from "lucide-react";

const ChatPanel = dynamic(
  () => import("./chat-panel").then((module) => module.ChatPanel),
  { ssr: false }
);

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  function toggleChat() {
    if (!open) setHasOpened(true);
    setOpen((current) => !current);
  }

  return (
    <>
      {hasOpened && <ChatPanel open={open} onClose={() => setOpen(false)} />}
      <button
        type="button"
        onClick={toggleChat}
        className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-4 z-50 flex h-12 items-center gap-2 rounded-full bg-[var(--brand)] px-4 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03] sm:bottom-5 sm:right-5"
        aria-label={open ? "Close Rounak AI" : "Open Rounak AI"}
        aria-expanded={open}
      >
        {open ? <X className="size-5" /> : <Bot className="size-5" />}
        <span className="hidden sm:inline">{open ? "Close" : "Rounak AI"}</span>
      </button>
    </>
  );
}
