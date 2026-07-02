// Developed by Mahmoud - @MCV_M
// Mode selector dropdown (Speed / Deep thinking / Tito mode).

"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Zap, Brain, Rocket } from "lucide-react";
import { useChatStore } from "@/stores/chat-store";
import type { ChatMode } from "@/lib/types";

interface ModeSelectorProps {
  onChangeTito?: (on: boolean) => void;
  titoMode?: boolean;
}

export function ModeSelector({ onChangeTito, titoMode }: ModeSelectorProps) {
  const mode = useChatStore((s) => s.mode);
  const setMode = useChatStore((s) => s.setMode);

  const value = titoMode ? "tito" : mode;

  return (
    <Select
      value={value}
      onValueChange={(v) => {
        if (v === "tito") {
          onChangeTito?.(true);
          // Don't change base mode; tito overrides it
        } else {
          onChangeTito?.(false);
          setMode(v as ChatMode);
        }
      }}
    >
      <SelectTrigger className="h-9 w-[130px] sm:w-[150px] text-xs rounded-full bg-muted/60 border-border/60 hover:bg-muted focus:ring-primary/40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="speed" className="text-xs">
          <span className="flex items-center gap-2">
            <Zap size={12} className="text-primary" />
            سرعة
          </span>
        </SelectItem>
        <SelectItem value="think" className="text-xs">
          <span className="flex items-center gap-2">
            <Brain size={12} className="text-primary" />
            تفكير عميق
          </span>
        </SelectItem>
        <SelectItem value="tito" className="text-xs">
          <span className="flex items-center gap-2">
            <Rocket size={12} className="text-primary" />
            Tito Mode
          </span>
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
