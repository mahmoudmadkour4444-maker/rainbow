// Developed by Mahmoud - @MCV_M
// File extraction: parses assistant markdown responses to detect file blocks
// like ```lang:path/to/file.ext — collects them as workspace files.

export interface ExtractedFile {
  path: string;     // file path
  language: string; // language hint (for syntax highlighting later)
  content: string;  // file content
  size: number;     // byte size
}

export interface ParsedAssistantResponse {
  /** Markdown to render in chat (with file blocks replaced by a compact indicator) */
  displayMarkdown: string;
  /** Files extracted from the response */
  files: ExtractedFile[];
  /** True if at least one file was extracted */
  hasFiles: boolean;
  /** Tool-use log entries (used to render the ⚡ indicator) */
  toolLogs: Array<{ action: string; detail: string }>;
}

/**
 * Parses an assistant response. Looks for fenced code blocks of the form
 *   ```lang:path/to/file.ext
 *   <content>
 *   ```
 * and replaces them in the display markdown with a compact placeholder.
 */
export function parseAssistantResponse(raw: string): ParsedAssistantResponse {
  const files: ExtractedFile[] = [];
  const toolLogs: Array<{ action: string; detail: string }> = [];

  // Regex: ```lang:path\n...content...\n```
  // lang is optional; path is what we care about
  const fenceRegex = /```([a-zA-Z0-9_+-]*)\s*:\s*([^\n`]+)\n([\s\S]*?)```/g;

  let displayMarkdown = raw.replace(
    fenceRegex,
    (_match, lang: string, path: string, content: string) => {
      const trimmedPath = path.trim();
      const trimmedContent = content.replace(/\n$/, "");
      const file: ExtractedFile = {
        path: trimmedPath,
        language: (lang || "").trim(),
        content: trimmedContent,
        size: new TextEncoder().encode(trimmedContent).length,
      };
      files.push(file);
      toolLogs.push({
        action: "Wrote",
        detail: `1 file (${trimmedPath})`,
      });
      // Compact placeholder — the React renderer will turn this into a pretty chip
      return `\n\n[[TITO_FILE:${files.length - 1}]]\n\n`;
    }
  );

  // Also detect simple (non-file) code blocks and tag them as "explored" tool logs
  // for the ⚡ indicator, but keep them inline (per plan: small code stays inline).
  // We won't add tool logs for those — they're already shown inline.

  return {
    displayMarkdown,
    files,
    hasFiles: files.length > 0,
    toolLogs,
  };
}

/**
 * Counts inline (non-file) code blocks for the ⚡ indicator display.
 */
export function countInlineCodeBlocks(markdown: string): number {
  // Matches ```...``` blocks that DON'T have a `:path` suffix
  const matches = markdown.match(/```[a-zA-Z0-9_+-]*\s*\n[\s\S]*?```/g) || [];
  return matches.length;
}

/**
 * Truncates a long file path for display.
 */
export function shortenPath(path: string, max = 40): string {
  if (path.length <= max) return path;
  const parts = path.split("/");
  if (parts.length <= 2) return path;
  return `${parts[0]}/…/${parts[parts.length - 1]}`;
}
