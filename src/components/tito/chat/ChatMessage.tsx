// Developed by Mahmoud - @MCV_M
// Single chat message — handles both user (RTL bubble) and assistant (bubbleless, markdown).
// Renders file placeholders, tool indicators, and the thought process panel.

"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import type { UIMessage, WorkspaceFile } from "@/lib/types";
import { CodeBlock } from "./CodeBlock";
import { FileChip } from "./FileChip";
import { ThoughtProcess } from "./ThoughtProcess";
import { ToolIndicator } from "./ToolIndicator";
import { Bot, User } from "lucide-react";
import { motion } from "framer-motion";
import { findModel } from "@/lib/ai-providers";

interface ChatMessageProps {
  message: UIMessage;
  isLast: boolean;
  isStreaming: boolean;
  onOpenFile?: (file: WorkspaceFile) => void;
}

export function ChatMessage({
  message,
  isLast,
  isStreaming,
  onOpenFile,
}: ChatMessageProps) {
  if (message.role === "user") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end px-3 sm:px-6 my-3"
      >
        <div className="flex flex-col items-end gap-1 max-w-[85%] sm:max-w-[70%]">
          {/* Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 justify-end mb-1">
              {message.attachments.map((a, i) => (
                <div
                  key={i}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-border bg-muted"
                >
                  {a.dataUrl && (
                    <img
                      src={a.dataUrl}
                      alt={a.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="user-bubble text-[0.95rem] leading-relaxed whitespace-pre-wrap break-words">
            {message.content}
          </div>
        </div>
      </motion.div>
    );
  }

  // Assistant — bubbleless, markdown rendered directly on background
  const isPlaceholder =
    isLast && isStreaming && (!message.content || message.content.length === 0);

  // Split content on [[TITO_FILE:n]] placeholders
  const parts = message.content.split(/(\[\[TITO_FILE:\d+\]\])/g);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="px-3 sm:px-6 my-3"
    >
      <div className="flex gap-3 max-w-[95%] sm:max-w-[85%]">
        <div className="shrink-0 w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center mt-1">
          <Bot size={16} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          {/* Header: model + thinking status */}
          <div className="flex items-center gap-2 mb-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/80">تيتو</span>
            {message.model && (
              <span className="px-1.5 py-0.5 rounded bg-muted text-[10px]" dir="ltr">
                {findModel(message.model)?.label || message.model}
              </span>
            )}
          </div>

          {/* Thought process */}
          <ThoughtProcess
            reasoning={message.reasoning}
            thinking={isPlaceholder}
          />

          {/* Tool indicator */}
          {message.toolLogs && message.toolLogs.length > 0 && (
            <ToolIndicator logs={message.toolLogs} />
          )}

          {/* Body */}
          {isPlaceholder ? (
            <div className="flex items-center gap-1.5 text-muted-foreground text-sm py-2">
              <span className="inline-block w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="inline-block w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="inline-block w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          ) : (
            <div className="tito-prose">
              {parts.map((part, i) => {
                const m = part.match(/^\[\[TITO_FILE:(\d+)\]\]$/);
                if (m && message.files) {
                  const idx = parseInt(m[1], 10);
                  const file = message.files[idx];
                  if (file) {
                    return <FileChip key={i} file={file} onOpen={onOpenFile} />;
                  }
                }
                if (!part.trim()) return null;
                return (
                  <ReactMarkdown
                    key={i}
                    components={{
                      code({ node, className, children, ...props }: any) {
                        const inline = !className;
                        const match = /language-(\w+)/.exec(className || "");
                        const code = String(children).replace(/\n$/, "");
                        if (inline) {
                          return (
                            <code className={className} {...props}>
                              {children}
                            </code>
                          );
                        }
                        return (
                          <CodeBlock
                            code={code}
                            language={match ? match[1] : "text"}
                          />
                        );
                      },
                      // Ensure RTL for Arabic text inside markdown
                      p({ children }) {
                        return <p dir="auto">{children}</p>;
                      },
                      li({ children }) {
                        return <li dir="auto">{children}</li>;
                      },
                      h1({ children }) {
                        return <h1 dir="auto">{children}</h1>;
                      },
                      h2({ children }) {
                        return <h2 dir="auto">{children}</h2>;
                      },
                      h3({ children }) {
                        return <h3 dir="auto">{children}</h3>;
                      },
                    }}
                  >
                    {part}
                  </ReactMarkdown>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
