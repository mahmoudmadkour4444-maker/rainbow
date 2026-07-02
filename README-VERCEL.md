# Tito AI - رفع على Vercel

## 📦 المحتويات

الـ ZIP فيه:
- `src/` - كود التطبيق كامل (Next.js 16 + TypeScript)
- `public/` - الأيقونات والملفات الثابتة
- `prisma/` - database schema
- `package.json` - كل الـ dependencies
- `next.config.ts`, `tsconfig.json`, `tailwind.config.ts` - الإعدادات

## 🚀 خطوات الرفع على Vercel

### 1. ارفع الـ ZIP
1. فك ضغط `tito-ai-vercel.zip` في فولدر
2. ادخل على [vercel.com](https://vercel.com) واعمل login
3. اضغط **"Add New"** → **"Project"**
4. اضغط **"Browse"** واختار الفولدر (مش الـ ZIP نفسه)

### 2. إعداد Environment Variables
في صفحة **"Environment Variables"** قبل ما تضغط Deploy، ضيف دول:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `AIzaSyCMR62nEaKcfRts4UsAbwiwGcYePM1bd6I` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `wiki-5fdb9.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_DATABASE_URL` | `https://wiki-5fdb9-default-rtdb.europe-west1.firebasedatabase.app` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `wiki-5fdb9` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `wiki-5fdb9.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `77364766797` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `1:77364766797:web:2b2f2992657882052f5404` |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | `G-1W9DKRDQH3` |
| `OPENROUTER_API_KEY` | `your_openrouter_api_key_here` |
| `GROQ_API_KEY` | `your_groq_api_key_here` |
| `JWT_SECRET` | `tito-ai-jwt-secret-mahmoud-mcv-m-2026-very-long-and-random-string-7c9f3a` |

### 3. اضغط Deploy
- Vercel هيعمل build تلقائياً
- الموقع هيكون جاهز على `https://tito-ai.vercel.app` (أو اسم تاني حسب حسابك)

## ⚠️ ملاحظات مهمة

### Firebase Realtime Database Rules
عشان الـ database يشتغل صح، روح على Firebase Console → Realtime Database → Rules وحط:

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "usernames": {
      ".read": true,
      ".write": "auth != null"
    },
    "fingerprints": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "chats": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    }
  }
}
```

> **ملاحظة:** الـ auth هنا بيتعمله بـ JWT منفصل (مش Firebase Auth)، فمش هتقدر تستخدم `auth.uid` مباشرة. لو عايز rules أبسط للتجربة، استخدم:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

### Groq API
الـ Groq API key ممكن يشتغل أو لأ حسب المنطقة. لو حصل 403، استخدم موديلات OpenRouter فقط (هما الافتراضية في الكود).

### Puter.js
Puter.js بيشتغل في المتصفح من غير API key - كل مستخدم بياخد استخدامه على حسابه. مفيش حاجة لازم تعملها.

## 🔧 بعد الرفع

1. **تأكد إن الموقع بيفتح** - روح على الـ URL اللي Vercel أدالك
2. **جرّب التسجيل** - اعمل حساب تجريبي
3. **جرّب الشات** - بعت رسالة وانتظر الرد
4. **لو فيه أخطاء** - شوف Vercel Function Logs

## 📞 الدعم
- Developer: Mahmoud - [@MCV_M](https://t.me/MCV_M)
