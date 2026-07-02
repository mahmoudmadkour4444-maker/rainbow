// Developed by Mahmoud - @MCV_M
// Unified AI provider interface: routes requests across Groq, OpenRouter, and Puter.js
// with automatic fallback. Server-side only (API keys never reach the browser).

export type ChatRole = "system" | "user" | "assistant";
export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface VisionMessage extends ChatMessage {
  images?: string[]; // base64 or URL
}

export type ProviderName = "groq" | "openrouter" | "puter";

export interface AIModel {
  id: string;
  label: string;
  provider: ProviderName;
  vision?: boolean;
  tier: "free" | "fast" | "smart" | "powerful";
  description?: string;
}

export const AVAILABLE_MODELS: AIModel[] = [
  // ---- OpenRouter (free, working slugs verified) ----
  {
    id: "nvidia/nemotron-3-super-120b-a12b:free",
    label: "Nemotron 3 Super 120B",
    provider: "openrouter",
    tier: "fast",
    description: "سريع ومجاني - مناسب للشرح والمحادثات",
  },
  {
    id: "google/gemma-4-26b-a4b-it:free",
    label: "Gemma 4 26B",
    provider: "openrouter",
    tier: "fast",
    description: "خفيف وسريع - مهام بسيطة",
  },
  {
    id: "openai/gpt-oss-120b:free",
    label: "GPT-OSS 120B",
    provider: "openrouter",
    tier: "smart",
    description: "بديل قوي متوازن - مهام عامة",
  },
  {
    id: "qwen/qwen3-next-80b-a3b-instruct:free",
    label: "Qwen3 Next 80B",
    provider: "openrouter",
    tier: "smart",
    description: "تفكير منطقي - حل مسائل وكود",
  },
  {
    id: "deepseek/deepseek-chat-v3-0324",
    label: "DeepSeek V3",
    provider: "openrouter",
    tier: "smart",
    description: "شرح وتلخيص دقيق (مدفوع برصيد رمزي)",
  },
  // ---- Groq (fast / speed mode) — may be region-restricted, kept as option ----
  {
    id: "llama-3.3-70b-versatile",
    label: "Llama 3.3 70B (Groq)",
    provider: "groq",
    tier: "fast",
    description: "Groq — أسرع استجابة (متجاوب حسب المنطقة)",
  },
  {
    id: "llama-4-scout-17b-16e-instruct",
    label: "Llama 4 Scout (Groq)",
    provider: "groq",
    vision: true,
    tier: "fast",
    description: "متعدد الوسائط - فهم صور ونص",
  },
  // ---- Puter.js (free, no API key, runs through user's account) ----
  {
    id: "claude-3-5-haiku",
    label: "Claude 3.5 Haiku (Puter)",
    provider: "puter",
    tier: "smart",
    description: "Anthropic عبر Puter - مجاني بالكامل",
  },
  {
    id: "deepseek-chat-v3-0324",
    label: "DeepSeek V3 (Puter)",
    provider: "puter",
    tier: "smart",
    description: "DeepSeek عبر Puter - بدون مفتاح",
  },
  {
    id: "baidu/ernie-4.5-vl-424b",
    label: "Ernie 4.5 VL",
    provider: "puter",
    vision: true,
    tier: "powerful",
    description: "Baidu Ernie - رؤية متقدمة",
  },
  {
    id: "amazon/nova-pro-v1",
    label: "Amazon Nova Pro",
    provider: "puter",
    vision: true,
    tier: "powerful",
    description: "Nova Pro - رؤية ونص",
  },
];

// Default (weakest) model shown to guests before login — use a reliable free model
export const GUEST_MODEL_ID = "nvidia/nemotron-3-super-120b-a12b:free";

// Smart auto-pick vision model based on which provider has best free quota left
export const DEFAULT_VISION_MODELS: AIModel[] = [
  AVAILABLE_MODELS.find((m) => m.id === "llama-4-scout-17b-16e-instruct")!,
  AVAILABLE_MODELS.find((m) => m.id === "baidu/ernie-4.5-vl-424b")!,
  AVAILABLE_MODELS.find((m) => m.id === "amazon/nova-pro-v1")!,
];

export function findModel(id: string): AIModel | undefined {
  return AVAILABLE_MODELS.find((m) => m.id === id);
}

// ============================================================
// Provider implementations (server-side only)
// ============================================================

interface ProviderResponse {
  text: string;
  reasoning?: string;
  finishReason?: string;
}

// ---- Groq ----
async function callGroq(
  model: string,
  messages: ChatMessage[],
  opts: { temperature?: number; signal?: AbortSignal } = {}
): Promise<ProviderResponse> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY missing");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    signal: opts.signal,
    body: JSON.stringify({
      model,
      messages,
      temperature: opts.temperature ?? 0.7,
      max_tokens: 4096,
      stream: false,
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Groq ${res.status}: ${txt.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content ?? "";
  const reasoning = data?.choices?.[0]?.message?.reasoning;
  return { text, reasoning, finishReason: data?.choices?.[0]?.finish_reason };
}

// ---- OpenRouter ----
async function callOpenRouter(
  model: string,
  messages: ChatMessage[],
  opts: { temperature?: number; signal?: AbortSignal } = {}
): Promise<ProviderResponse> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY missing");

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://tito-ai.app",
      "X-Title": "Tito AI",
    },
    signal: opts.signal,
    body: JSON.stringify({
      model,
      messages,
      temperature: opts.temperature ?? 0.7,
      max_tokens: 4096,
      stream: false,
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`OpenRouter ${res.status}: ${txt.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content ?? "";
  const reasoning = data?.choices?.[0]?.message?.reasoning;
  return { text, reasoning, finishReason: data?.choices?.[0]?.finish_reason };
}

// ---- Puter.js (cannot call from server; client uses window.puter) ----
// We provide a stub here so server-side code can detect & reject Puter models.
// Puter calls happen in the browser via the PuterProvider client wrapper.

// ============================================================
// Unified dispatcher (server-side; routes non-Puter models)
// ============================================================

export async function dispatchChat(
  model: AIModel,
  messages: ChatMessage[],
  opts: { temperature?: number; signal?: AbortSignal } = {}
): Promise<ProviderResponse> {
  if (model.provider === "groq") return callGroq(model.id, messages, opts);
  if (model.provider === "openrouter")
    return callOpenRouter(model.id, messages, opts);
  if (model.provider === "puter") {
    throw new Error(
      "Puter.js models can only be called from the browser. Use /api/chat with provider=puter fallback or call window.puter directly."
    );
  }
  throw new Error(`Unknown provider: ${model.provider}`);
}

// ============================================================
// Provider fallback strategy
// ============================================================
export const FALLBACK_CHAIN: Record<AIModel["tier"], string[]> = {
  free: [
    "nvidia/nemotron-3-super-120b-a12b:free",
    "google/gemma-4-26b-a4b-it:free",
    "deepseek/deepseek-chat-v3-0324",
  ],
  fast: [
    "nvidia/nemotron-3-super-120b-a12b:free",
    "google/gemma-4-26b-a4b-it:free",
    "llama-3.3-70b-versatile",
    "deepseek/deepseek-chat-v3-0324",
  ],
  smart: [
    "openai/gpt-oss-120b:free",
    "qwen/qwen3-next-80b-a3b-instruct:free",
    "deepseek/deepseek-chat-v3-0324",
    "nvidia/nemotron-3-super-120b-a12b:free",
  ],
  powerful: [
    "qwen/qwen3-next-80b-a3b-instruct:free",
    "openai/gpt-oss-120b:free",
    "deepseek/deepseek-chat-v3-0324",
    "nvidia/nemotron-3-super-120b-a12b:free",
  ],
};

export async function dispatchChatWithFallback(
  startModel: AIModel,
  messages: ChatMessage[],
  opts: { temperature?: number; signal?: AbortSignal } = {}
): Promise<ProviderResponse & { usedModel: string }> {
  // Try the requested model first
  try {
    if (startModel.provider !== "puter") {
      const r = await dispatchChat(startModel, messages, opts);
      if (r.text && r.text.trim().length > 0) {
        return { ...r, usedModel: startModel.id };
      }
    }
  } catch (e) {
    console.warn(`[TitoAI] Primary model ${startModel.id} failed:`, e);
  }

  // Fallback chain (skip Puter models — those need client)
  const chain = FALLBACK_CHAIN[startModel.tier] ?? FALLBACK_CHAIN.free;
  for (const id of chain) {
    const m = findModel(id);
    if (!m || m.provider === "puter") continue;
    if (id === startModel.id) continue;
    try {
      const r = await dispatchChat(m, messages, opts);
      if (r.text && r.text.trim().length > 0) {
        return { ...r, usedModel: m.id };
      }
    } catch (e) {
      console.warn(`[TitoAI] Fallback ${id} failed:`, e);
    }
  }
  throw new Error("All AI providers failed. Try again later.");
}
