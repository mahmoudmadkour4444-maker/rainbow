// Developed by Mahmoud - @MCV_M
// Lists available models. If the user is NOT logged in, returns only the guest model.

import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  verifySession,
} from "@/lib/auth-server";
import { AVAILABLE_MODELS, GUEST_MODEL_ID, findModel } from "@/lib/ai-providers";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? verifySession(token) : null;

  if (!session) {
    // Guest: only the weakest (free) model
    const guest = findModel(GUEST_MODEL_ID);
    return NextResponse.json({
      models: guest ? [guest] : [],
      isGuest: true,
      current: GUEST_MODEL_ID,
    });
  }

  return NextResponse.json({
    models: AVAILABLE_MODELS,
    isGuest: false,
    current: null,
  });
}
