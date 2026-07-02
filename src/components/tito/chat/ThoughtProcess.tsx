// Developed by Mahmoud - @MCV_M
// Collapsible "Thought Process" indicator (🧠).

"use client";

import { useState } from "react";
import { ChevronDown, Brain } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ThoughtProcessProps {
  reasoning?: string;
  thinking?: boolean; // true while model is "thinking"
}

export function ThoughtProcess({ reasoning, thinking }: ThoughtProcessProps) {
  const [open, setOpen] = useState(false);

  if (!reasoning && !thinking) return null;

  return (
    <div className="my-2 rounded-xl border border-border/60 bg-card/40 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-muted/30 transition"
      >
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <Brain size={14} className="text-primary" />
          {thinking ? "بيفكر..." : "عملية التفكير"}
        </span>
        <ChevronDown
          size={14}
          className={`text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && reasoning && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 py-2 text-xs text-muted-foreground/90 leading-relaxed border-t border-border/40 whitespace-pre-wrap">
              {reasoning}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
