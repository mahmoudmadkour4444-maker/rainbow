// Developed by Mahmoud - @MCV_M
// Login endpoint. One smart endpoint — if user doesn't exist, returns USER_NOT_FOUND
// (the client offers to register instead).

import { NextRequest, NextResponse } from "next/server";
import {
  loginUser,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth-server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body?.username || "").trim();
    const password = String(body?.password || "");
    const fpHash = String(body?.fpHash || "").trim();

    if (!username || !password || !fpHash) {
      return NextResponse.json(
        { error: "INVALID_INPUT", message: "بيانات ناقصة" },
        { status: 400 }
      );
    }

    const { user, token } = await loginUser({ username, password, fpHash });

    const res = NextResponse.json({
      ok: true,
      user: { uid: user.uid, username: user.username },
    });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
    return res;
  } catch (e: any) {
    const code = e?.message || "UNKNOWN";
    const map: Record<string, { msg: string; status: number }> = {
      USER_NOT_FOUND: { msg: "المستخدم غير موجود", status: 404 },
      WRONG_PASSWORD: { msg: "كلمة السر غلط", status: 401 },
    };
    const entry = map[code] || { msg: "خطأ غير متوقع", status: 500 };
    return NextResponse.json(
      { error: code, message: entry.msg },
      { status: entry.status }
    );
  }
}
