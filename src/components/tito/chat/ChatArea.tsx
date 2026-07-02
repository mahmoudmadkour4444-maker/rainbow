// Developed by Mahmoud - @MCV_M
// Scrollable chat area with auto-scroll-to-bottom.

"use client";

import { useEffect, useRef } from "react";
import type { UIMessage, WorkspaceFile } from "@/lib/types";
import { ChatMessage } from "./ChatMessage";

interface ChatAreaProps {
  messages: UIMessage[];
  isSending: boolean;
  onOpenFile?: (file: WorkspaceFile) => void;
}

export function ChatArea({ messages, isSending, onOpenFile }: ChatAreaProps) {
  const endRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (endRef.current) {
      endRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto h-full"
    >
      <div className="max-w-3xl mx-auto py-4">
        {messages.map((m, i) => (
          <ChatMessage
            key={m.id}
            message={m}
            isLast={i === messages.length - 1}
            isStreaming={isSending}
            onOpenFile={onOpenFile}
          />
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}
