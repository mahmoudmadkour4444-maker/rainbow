// Developed by Mahmoud - @MCV_M
// Type definitions shared across the app.

export type ChatMode = "speed" | "think";

export interface UIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;            // raw markdown (for assistant) or text (for user)
  reasoning?: string;         // optional thinking-process text
  files?: WorkspaceFile[];    // files generated in this message
  toolLogs?: Array<{ action: string; detail: string }>;
  ts: number;
  model?: string;             // model that produced this (assistant)
  attachments?: Array<{ name: string; type: string; dataUrl?: string }>;
}

export interface WorkspaceFile {
  path: string;
  language: string;
  content: string;
  size: number;
  ts: number;
  messageId?: string;
}

export interface ClarifyingQuestion {
  prompt: string;
  options: Array<{ label: string; value: string }>;
  allowCustom: boolean;
}
