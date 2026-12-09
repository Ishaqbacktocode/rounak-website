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
        className="chat-launcher group fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-4 z-50 flex h-14 items-center gap-2.5 rounded-full border border-white/20 px-3 text-sm font-semibold text-white sm:bottom-5 sm:right-5"
        aria-label={open ? "Close Rounak AI" : "Open Rounak AI"}
        aria-expanded={open}
      >
        <span className="chat-launcher-mark flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/15">
          {open ? <X aria-hidden="true" className="size-[1.125rem]" /> : <Bot aria-hidden="true" className="size-[1.125rem]" />}
        </span>
        <span className="relative z-10 hidden pr-2 sm:inline">{open ? "Close" : "Rounak AI"}</span>
      </button>
    </>
  );
}
