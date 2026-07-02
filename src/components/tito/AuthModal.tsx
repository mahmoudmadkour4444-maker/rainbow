// Developed by Mahmoud - @MCV_M
// Auth modal — single smart button: login if user exists, else register.
// Uses browser fingerprint to enforce 5-account-per-device limit.

"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, Lock, User, Sparkles } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { generateFingerprint } from "@/lib/fingerprint";
import { toast } from "sonner";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** "login" mode triggered by a user trying to access locked features (e.g. change model) */
  initialMode?: "login" | "register";
}

export function AuthModal({ open, onOpenChange, initialMode }: AuthModalProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [fpHash, setFpHash] = useState<string>("");
  const setUser = useAuthStore((s) => s.setUser);
  const fetchSession = useAuthStore((s) => s.fetchSession);

  useEffect(() => {
    if (open) {
      generateFingerprint().then((fp) => {
        if (fp) setFpHash(fp.hash);
      });
      setHint(null);
      // If they came from a locked-feature click, show register hint
      if (initialMode === "register") {
        setHint("سجّل حساب جديد عشان تفتح كل الموديلات");
      }
    }
  }, [open, initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password || !fpHash) {
      toast.error("اكمل البيانات الأول");
      return;
    }
    setLoading(true);
    setHint(null);
    try {
      // Try login first — if user not found, fall back to register
      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, fpHash }),
      });
      const loginData = await loginRes.json();
      if (loginRes.ok) {
        setUser(loginData.user);
        toast.success(`أهلاً ${loginData.user.username}! 👋`);
        onOpenChange(false);
        setPassword("");
        return;
      }
      if (loginData.error === "WRONG_PASSWORD") {
        toast.error("كلمة السر غلط");
        return;
      }
      if (loginData.error === "USER_NOT_FOUND") {
        // Smart fallback → register
        setHint("المستخدم مش موجود — هنعملك حساب جديد تلقائيًا");
        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password, fpHash }),
        });
        const regData = await regRes.json();
        if (regRes.ok) {
          setUser(regData.user);
          await fetchSession();
          toast.success(`أهلاً بيك يا ${regData.user.username}! حسابك اتعمل 👋`);
          onOpenChange(false);
          setPassword("");
        } else {
          toast.error(regData.message || "مش قادرين نعمل الحساب");
        }
        return;
      }
      toast.error(loginData.message || "خطأ في تسجيل الدخول");
    } catch (e: any) {
      toast.error("فيه مشكلة في الاتصال");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold accent-glow">
              T
            </div>
            <div>
              <DialogTitle className="text-lg">دخول / تسجيل</DialogTitle>
              <DialogDescription className="text-xs">
                زرار واحد ذكي: لو الحساب موجود يسجل دخول، لو لأ يعمله تلقائيًا
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="auth-username" className="text-xs flex items-center gap-1">
              <User size={12} /> اسم المستخدم
            </Label>
            <Input
              id="auth-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="مثال: mahmoud"
              autoComplete="username"
              required
              className="bg-muted/40"
              dir="ltr"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="auth-password" className="text-xs flex items-center gap-1">
              <Lock size={12} /> كلمة السر
            </Label>
            <Input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              autoComplete="current-password"
              required
              className="bg-muted/40"
              dir="ltr"
            />
          </div>

          {hint && (
            <div className="text-xs text-primary/90 bg-primary/10 px-3 py-2 rounded-lg flex items-center gap-1.5">
              <Sparkles size={12} />
              <span>{hint}</span>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs"
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={loading}
              size="sm"
              className="bg-primary hover:bg-primary/90 text-xs"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> ثانية...
                </>
              ) : (
                "ادخل / سجّل"
              )}
            </Button>
          </DialogFooter>
        </form>

        <div className="text-[10px] text-muted-foreground/70 text-center pt-2 border-t border-border">
          🔒 بصمة المتصفح بتمنع إنشاء أكتر من 5 حسابات من نفس الجهاز
        </div>
      </DialogContent>
    </Dialog>
  );
}
