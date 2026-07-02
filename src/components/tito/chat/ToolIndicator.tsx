// Developed by Mahmoud - @MCV_M
// Collapsible tool-use indicator (⚡).
// Shows compact lines like "Wrote 1 file • Explored 2 files • Ran 1 command".

"use client";

import { useState } from "react";
import { ChevronDown, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ToolIndicatorProps {
  logs: Array<{ action: string; detail: string }>;
}

export function ToolIndicator({ logs }: ToolIndicatorProps) {
  const [open, setOpen] = useState(false);
  if (logs.length === 0) return null;

  // Aggregate
  const summary = logs
    .map((l) => `${l.action} ${l.detail}`)
    .join(" • ");

  return (
    <div className="my-2 rounded-xl border border-border/60 bg-card/40 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-muted/30 transition"
      >
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <Zap size={14} className="text-primary" />
          <span className="truncate max-w-[40ch]">{summary}</span>
        </span>
        <ChevronDown
          size={14}
          className={`text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <ul className="px-3 py-2 text-xs text-muted-foreground/90 space-y-1 border-t border-border/40">
              {logs.map((l, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="text-primary">⚡</span>
                  <span>{l.action}</span>
                  <span className="text-foreground/70">·</span>
                  <span>{l.detail}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
