// Developed by Mahmoud - @MCV_M
// Server-side auth: hash passwords with bcrypt, sign session JWT, verify in middleware.
// Used by /api/auth/* routes.

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db, firebaseConfig } from "./firebase";
import { ref, get, set, child, update } from "firebase/database";

const JWT_SECRET = process.env.JWT_SECRET || "tito-ai-dev-secret-change-me";
export const SESSION_COOKIE = "tito_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface SessionPayload {
  uid: string;
  username: string;
  fp: string;
  iat?: number;
  exp?: number;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}

export function signSession(payload: Omit<SessionPayload, "iat" | "exp">): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: SESSION_MAX_AGE_SECONDS,
  });
}

export function verifySession(token: string): SessionPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as SessionPayload;
    return decoded;
  } catch {
    return null;
  }
}

// ---- Firebase-backed user store ----
// Tree:
//   users/{uid} = { username, passwordHash, createdAt, fp, fpIndex }
//   fingerprints/{fpHash} = { count, uids: {uid: true} }
//   usernames/{lowerUsername} = uid   (for uniqueness lookup)

export interface UserRecord {
  uid: string;
  username: string;
  passwordHash: string;
  createdAt: number;
  fp: string;
  fpIndex: number; // which slot 1..5 this device is using for this user
}

export async function fingerprintCount(fpHash: string): Promise<number> {
  const snap = await get(ref(db, `fingerprints/${fpHash}/count`));
  return snap.exists() ? snap.val() : 0;
}

export async function registerUser(opts: {
  username: string;
  password: string;
  fpHash: string;
}): Promise<{ user: UserRecord; token: string }> {
  const username = opts.username.trim();
  const lower = username.toLowerCase();

  // 1. Uniqueness check
  const usernameSnap = await get(ref(db, `usernames/${lower}`));
  if (usernameSnap.exists()) {
    throw new Error("USERNAME_TAKEN");
  }

  // 2. Fingerprint limit check (max 5 accounts per device)
  const fpCount = await fingerprintCount(opts.fpHash);
  if (fpCount >= 5) {
    throw new Error("DEVICE_LIMIT_REACHED");
  }

  // 3. Create user record
  const uid =
    "u_" +
    Date.now().toString(36) +
    "_" +
    Math.random().toString(36).slice(2, 8);
  const passwordHash = await hashPassword(opts.password);
  const fpIndex = fpCount + 1;

  const user: UserRecord = {
    uid,
    username,
    passwordHash,
    createdAt: Date.now(),
    fp: opts.fpHash,
    fpIndex,
  };

  // Atomic-ish writes (Realtime DB has no transactions over REST without SDK; we use sequential writes)
  await set(ref(db, `users/${uid}`), user);
  await set(ref(db, `usernames/${lower}`), uid);
  await update(ref(db, `fingerprints/${opts.fpHash}`), {
    count: fpIndex,
    [`uids/${uid}`]: true,
  });

  const token = signSession({ uid, username, fp: opts.fpHash });
  return { user, token };
}

export async function loginUser(opts: {
  username: string;
  password: string;
  fpHash: string;
}): Promise<{ user: UserRecord; token: string }> {
  const lower = opts.username.trim().toLowerCase();
  const usernameSnap = await get(ref(db, `usernames/${lower}`));
  if (!usernameSnap.exists()) {
    throw new Error("USER_NOT_FOUND");
  }
  const uid = usernameSnap.val();
  const userSnap = await get(ref(db, `users/${uid}`));
  if (!userSnap.exists()) {
    throw new Error("USER_NOT_FOUND");
  }
  const user = userSnap.val() as UserRecord;

  const ok = await verifyPassword(opts.password, user.passwordHash);
  if (!ok) {
    throw new Error("WRONG_PASSWORD");
  }

  const token = signSession({ uid: user.uid, username: user.username, fp: opts.fpHash });
  return { user, token };
}

// Save chat to Firebase
export interface ChatRecord {
  id: string;
  uid: string;
  title: string;
  mode: "speed" | "think";
  model: string;
  createdAt: number;
  updatedAt: number;
  messages: Array<{
    role: "user" | "assistant";
    content: string;
    reasoning?: string;
    ts: number;
    files?: string[]; // file names generated
  }>;
}

export async function saveChat(chat: ChatRecord): Promise<void> {
  await set(ref(db, `chats/${chat.uid}/${chat.id}`), chat);
}

export async function listChats(uid: string): Promise<ChatRecord[]> {
  const snap = await get(ref(db, `chats/${uid}`));
  if (!snap.exists()) return [];
  const obj = snap.val() as Record<string, ChatRecord>;
  return Object.values(obj).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getChat(uid: string, chatId: string): Promise<ChatRecord | null> {
  const snap = await get(ref(db, `chats/${uid}/${chatId}`));
  return snap.exists() ? (snap.val() as ChatRecord) : null;
}

export async function deleteChat(uid: string, chatId: string): Promise<void> {
  await set(ref(db, `chats/${uid}/${chatId}`), null);
}
