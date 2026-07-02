// Developed by Mahmoud - @MCV_M
// Save / list / delete user chats (only when authenticated).

import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  verifySession,
  saveChat,
  listChats,
  deleteChat,
  type ChatRecord,
} from "@/lib/auth-server";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? verifySession(token) : null;
  if (!session) {
    return NextResponse.json({ chats: [] });
  }
  const chats = await listChats(session.uid);
  return NextResponse.json({ chats });
}

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? verifySession(token) : null;
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as ChatRecord;
  if (body.uid !== session.uid) {
    return NextResponse.json({ ok: false, message: "UID mismatch" }, { status: 403 });
  }
  await saveChat(body);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? verifySession(token) : null;
  if (!session) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const chatId = req.nextUrl.searchParams.get("id");
  if (!chatId) {
    return NextResponse.json({ ok: false, message: "Missing id" }, { status: 400 });
  }
  await deleteChat(session.uid, chatId);
  return NextResponse.json({ ok: true });
}
