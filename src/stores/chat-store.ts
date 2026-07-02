// Developed by Mahmoud - @MCV_M
// Chat store: messages, current mode/model, sending state.
// Owns the send pipeline (calls /api/chat and falls back to Puter.js client-side if needed).

import { create } from "zustand";
import type { ChatMode, UIMessage, WorkspaceFile } from "@/lib/types";
import { parseAssistantResponse } from "@/lib/file-parser";
import { useWorkspaceStore } from "./workspace-store";
import { useAuthStore } from "./auth-store";
import { GUEST_MODEL_ID, findModel, type AIModel } from "@/lib/ai-providers";

interface ChatState {
  messages: UIMessage[];
  mode: ChatMode;
  modelId: string;
  isSending: boolean;
  lastError: string | null;

  setMode: (m: ChatMode) => void;
  setModelId: (id: string) => void;
  setMessages: (msgs: UIMessage[]) => void;
  clearChat: () => void;
  pushUserMessage: (msg: UIMessage) => void;

  send: (opts: {
    text: string;
    images?: string[]; // base64 data URLs
    mode?: ChatMode;
    modelId?: string;
    isTitoMode?: boolean;
  }) => Promise<void>;
}

// Minimal types for window.puter (loaded via script in layout)
declare global {
  interface Window {
    puter?: any;
  }
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  mode: "speed",
  modelId: GUEST_MODEL_ID,
  isSending: false,
  lastError: null,

  setMode: (m) => set({ mode: m }),
  setModelId: (id) => set({ modelId: id }),
  setMessages: (msgs) => set({ messages: msgs }),
  clearChat: () => set({ messages: [], lastError: null }),
  pushUserMessage: (msg) =>
    set((s) => ({ messages: [...s.messages, msg] })),

  send: async ({ text, images = [], mode, modelId, isTitoMode }) => {
    const state = get();
    const effectiveMode = mode ?? (isTitoMode ? "tito" : state.mode);
    const auth = useAuthStore.getState();
    let effectiveModelId = modelId ?? state.modelId;
    if (!auth.user) effectiveModelId = GUEST_MODEL_ID;
    const model = findModel(effectiveModelId) ?? findModel(GUEST_MODEL_ID)!;

    // Push user message
    const userMsg: UIMessage = {
      id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      role: "user",
      content: text,
      ts: Date.now(),
      attachments: images.length
        ? images.map((d, i) => ({
            name: `image-${i + 1}`,
            type: "image",
            dataUrl: d,
          }))
        : undefined,
    };
    set((s) => ({
      messages: [...s.messages, userMsg],
      isSending: true,
      lastError: null,
      mode: effectiveMode,
    }));

    // Build message history (strip UI-only fields)
    const apiMessages = [
      ...get().messages.map((m) => ({ role: m.role, content: m.content })),
    ];
    // The last item is the user message we just pushed — keep it.
    // (We are sending the history including the latest user turn.)

    // Temporary assistant placeholder so UI shows the loading dots
    const placeholderId = `a_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const placeholder: UIMessage = {
      id: placeholderId,
      role: "assistant",
      content: "",
      ts: Date.now(),
      model: model.id,
    };
    set((s) => ({ messages: [...s.messages, placeholder] }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages,
          model: model.id,
          mode: effectiveMode,
          images,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || `HTTP ${res.status}`);
      }
      const data = await res.json();

      let text: string;
      let reasoning: string | undefined;
      let usedModel: string = model.id;

      if (data.provider === "puter") {
        // Fallback to window.puter
        if (typeof window !== "undefined" && window.puter?.ai?.chat) {
          const puterMessages = [
            ...data.messages,
            // images are already attached to user message via content?
          ];
          // For vision, Puter accepts {content: [{type: 'text', text}, {type: 'image_url', image_url: {url}}]}
          // but for simplicity, pass text-only here. Vision auto-pick handles routing.
          const puterResp = await window.puter.ai.chat(puterMessages, {
            model: data.model,
            stream: false,
          });
          text =
            (typeof puterResp === "string" && puterResp) ||
            puterResp?.message?.content ||
            puterResp?.text ||
            "";
          usedModel = data.model;
        } else {
          throw new Error("Puter.js not loaded yet — try again in a moment");
        }
      } else {
        text = data.text || "";
        reasoning = data.reasoning;
        usedModel = data.model;
      }

      if (!text || !text.trim()) {
        throw new Error("Empty response from model");
      }

      // Parse out files and update workspace
      const parsed = parseAssistantResponse(text);
      const newFiles: WorkspaceFile[] = parsed.files.map((f) => ({
        path: f.path,
        language: f.language,
        content: f.content,
        size: f.size,
        ts: Date.now(),
        messageId: placeholderId,
      }));
      if (newFiles.length > 0) {
        useWorkspaceStore.getState().addFiles(newFiles);
      }

      // Replace placeholder with the real assistant message
      const assistantMsg: UIMessage = {
        id: placeholderId,
        role: "assistant",
        content: parsed.displayMarkdown,
        reasoning,
        files: newFiles,
        toolLogs: parsed.toolLogs,
        ts: Date.now(),
        model: usedModel,
      };
      set((s) => ({
        messages: s.messages.map((m) =>
          m.id === placeholderId ? assistantMsg : m
        ),
        isSending: false,
      }));
    } catch (e: any) {
      const errMsg =
        e?.message === "Failed to fetch"
          ? "مفيش نت أو السيرفر مش راضي يرد. حاول تاني."
          : `حصل خطأ: ${e?.message || "غير معروف"}`;
      set((s) => ({
        messages: s.messages.map((m) =>
          m.id === placeholderId
            ? {
                ...m,
                content: `⚠️ ${errMsg}`,
                ts: Date.now(),
              }
            : m
        ),
        isSending: false,
        lastError: errMsg,
      }));
    }
  },
}));

// Helper: smart auto-pick for vision requests (called from Composer when image attached)
export function pickVisionModel(authed: boolean): AIModel | null {
  if (!authed) {
    // Guest: only Groq Scout is vision-capable among non-Puter options
    return findModel("llama-4-scout-17b-16e-instruct") || null;
  }
  // Prefer Puter Baidu Ernie 4.5 VL (free, no quota), fallback to Groq Scout, then Puter Nova Pro
  return (
    findModel("baidu/ernie-4.5-vl-424b") ||
    findModel("llama-4-scout-17b-16e-instruct") ||
    findModel("amazon/nova-pro-v1") ||
    null
  );
}
