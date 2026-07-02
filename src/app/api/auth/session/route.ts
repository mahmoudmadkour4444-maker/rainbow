// Developed by Mahmoud - @MCV_M
// Returns the currently-logged-in user (or null) based on the session cookie.

import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  verifySession,
} from "@/lib/auth-server";

export const runtime = "nodejs";

export async function GET(_req: NextRequest) {
  const token = _req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ user: null });
  }
  const session = verifySession(token);
  if (!session) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({
    user: { uid: session.uid, username: session.username },
  });
}
