// Developed by Mahmoud - @MCV_M
// Inline code block with copy button + syntax-highlighted preview.

"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { toast } from "sonner";
import { shortenPath } from "@/lib/file-parser";

interface CodeBlockProps {
  code: string;
  language?: string;
  path?: string; // optional file path
  inline?: boolean;
}

export function CodeBlock({ code, language, path, inline }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("اتنسخ ✦", { duration: 1500 });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("مش قادر أنسخ");
    }
  };

  if (inline) {
    return (
      <code className="bg-muted text-primary px-1.5 py-0.5 rounded text-[0.85em] font-mono">
        {code}
      </code>
    );
  }

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-border bg-[#0d1117]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#161b22] border-b border-border">
        <span className="text-xs text-muted-foreground font-mono truncate max-w-[60%]" dir="ltr">
          {path ? shortenPath(path) : language || "code"}
        </span>
        <button
          onClick={handleCopy}
          className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1 px-2 py-0.5 rounded hover:bg-muted/50"
          aria-label="نسخ الكود"
        >
          {copied ? (
            <>
              <Check size={12} /> اتنسخ
            </>
          ) : (
            <>
              <Copy size={12} /> نسخ
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto text-sm" dir="ltr">
        <SyntaxHighlighter
          language={language || "text"}
          style={oneDark}
          customStyle={{
            margin: 0,
            background: "transparent",
            padding: "0.75rem",
            fontSize: "0.85rem",
            fontFamily: "var(--font-jetbrains-mono), monospace",
          }}
          codeTagProps={{
            style: { fontFamily: "var(--font-jetbrains-mono), monospace" },
          }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
