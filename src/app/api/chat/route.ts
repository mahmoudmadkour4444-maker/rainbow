// Developed by Mahmoud - @MCV_M
// Main chat endpoint. Routes to Groq / OpenRouter. For Puter.js models, returns
// a marker so the client falls back to calling window.puter directly.

import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  verifySession,
} from "@/lib/auth-server";
import {
  AVAILABLE_MODELS,
  GUEST_MODEL_ID,
  dispatchChatWithFallback,
  findModel,
  type ChatMessage,
} from "@/lib/ai-providers";
import { SYSTEM_PROMPTS } from "@/lib/system-prompts";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const messages: ChatMessage[] = Array.isArray(body?.messages) ? body.messages : [];
    const requestedModelId = String(body?.model || GUEST_MODEL_ID);
    const mode: "speed" | "think" | "tito" = body?.mode || "speed";
    const images: string[] = Array.isArray(body?.images) ? body.images : [];

    // Auth check — guests get locked to GUEST_MODEL_ID
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? verifySession(token) : null;
    let modelId = requestedModelId;
    if (!session) {
      modelId = GUEST_MODEL_ID;
    }

    const model = findModel(modelId) ?? findModel(GUEST_MODEL_ID)!;

    // Pick system prompt
    let systemPrompt = SYSTEM_PROMPTS.chat;
    if (mode === "tito") systemPrompt = SYSTEM_PROMPTS.tito;
    else if (mode === "think") systemPrompt = SYSTEM_PROMPTS.chat; // think = deep, but still chat personality
    if (images.length > 0) systemPrompt = SYSTEM_PROMPTS.vision;

    const finalMessages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ];

    // If Puter.js model — return marker so client calls window.puter
    if (model.provider === "puter") {
      return NextResponse.json({
        provider: "puter",
        model: model.id,
        systemPrompt,
        messages: finalMessages,
      });
    }

    // Otherwise dispatch server-side with fallback
    const r = await dispatchChatWithFallback(model, finalMessages, {
      temperature: mode === "think" || mode === "tito" ? 0.5 : 0.7,
    });

    return NextResponse.json({
      provider: model.provider,
      model: r.usedModel,
      text: r.text,
      reasoning: r.reasoning,
    });
  } catch (e: any) {
    console.error("[/api/chat] error:", e);
    return NextResponse.json(
      { error: e?.message || "CHAT_FAILED" },
      { status: 500 }
    );
  }
}
