// Developed by Mahmoud - @MCV_M
// Registration endpoint. Enforces fingerprint limit (5 accounts per device).

import { NextRequest, NextResponse } from "next/server";
import {
  registerUser,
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
    if (username.length < 3 || username.length > 24) {
      return NextResponse.json(
        { error: "USERNAME_LENGTH", message: "اسم المستخدم لازم 3-24 حرف" },
        { status: 400 }
      );
    }
    if (!/^[a-zA-Z0-9_\u0600-\u06FF.\-]+$/.test(username)) {
      return NextResponse.json(
        {
          error: "USERNAME_CHARS",
          message: "اسم المستخدم: حروف وأرقام و _ . - فقط",
        },
        { status: 400 }
      );
    }
    if (password.length < 4) {
      return NextResponse.json(
        { error: "PASSWORD_SHORT", message: "كلمة السر لازم 4 أحرف على الأقل" },
        { status: 400 }
      );
    }

    const { user, token } = await registerUser({ username, password, fpHash });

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
      USERNAME_TAKEN: { msg: "اسم المستخدم محجوز، جرب غيره", status: 409 },
      DEVICE_LIMIT_REACHED: {
        msg: "وصلت للحد الأقصى (5 حسابات) من نفس الجهاز",
        status: 403,
      },
    };
    const entry = map[code] || { msg: "خطأ غير متوقع", status: 500 };
    return NextResponse.json(
      { error: code, message: entry.msg },
      { status: entry.status }
    );
  }
}
