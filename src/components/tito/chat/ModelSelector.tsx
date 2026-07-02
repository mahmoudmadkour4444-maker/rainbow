// Developed by Mahmoud - @MCV_M
// Model selector dropdown. Locked to guest model if not authenticated.

"use client";

import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Lock } from "lucide-react";
import type { AIModel } from "@/lib/ai-providers";
import { GUEST_MODEL_ID } from "@/lib/ai-providers";
import { useAuthStore } from "@/stores/auth-store";
import { useChatStore } from "@/stores/chat-store";
import { toast } from "sonner";

export function ModelSelector() {
  const [models, setModels] = useState<AIModel[]>([]);
  const [isGuest, setIsGuest] = useState(true);
  const user = useAuthStore((s) => s.user);
  const modelId = useChatStore((s) => s.modelId);
  const setModelId = useChatStore((s) => s.setModelId);

  useEffect(() => {
    fetch("/api/models")
      .then((r) => r.json())
      .then((data) => {
        setModels(data.models || []);
        setIsGuest(!!data.isGuest);
        if (data.isGuest) {
          setModelId(GUEST_MODEL_ID);
        }
      });
  }, [user?.uid, setModelId]);

  // Group models by provider
  const grouped = models.reduce<Record<string, AIModel[]>>((acc, m) => {
    (acc[m.provider] ||= []).push(m);
    return acc;
  }, {});
  const providerLabels: Record<string, string> = {
    groq: "Groq — سريع",
    openrouter: "OpenRouter — تفكير عميق",
    puter: "Puter.js — مجاني بالكامل",
  };

  return (
    <div className="relative">
      <Select
        value={modelId}
        onValueChange={(v) => {
          if (isGuest && v !== GUEST_MODEL_ID) {
            toast.info("سجّل دخول عشان تقدر تغير الموديل");
            return;
          }
          setModelId(v);
        }}
        disabled={isGuest}
      >
        <SelectTrigger
          className="h-9 w-[140px] sm:w-[180px] text-xs rounded-full bg-muted/60 border-border/60 hover:bg-muted focus:ring-primary/40 data-[placeholder]:text-muted-foreground"
          aria-label="اختيار الموديل"
        >
          <SelectValue placeholder="الموديل" />
        </SelectTrigger>
        <SelectContent className="max-h-[300px]">
          {Object.entries(grouped).map(([provider, list]) => (
            <SelectGroup key={provider}>
              <SelectLabel className="text-xs text-muted-foreground">
                {providerLabels[provider] || provider}
              </SelectLabel>
              {list.map((m) => (
                <SelectItem key={m.id} value={m.id} className="text-xs">
                  <div className="flex flex-col items-start py-0.5">
                    <span className="font-medium">{m.label}</span>
                    {m.description && (
                      <span className="text-[10px] text-muted-foreground">
                        {m.description}
                      </span>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
      {isGuest && (
        <div
          className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-muted border border-border flex items-center justify-center"
          title="مقفل — سجّل دخول"
        >
          <Lock size={8} className="text-muted-foreground" />
        </div>
      )}
    </div>
  );
}
