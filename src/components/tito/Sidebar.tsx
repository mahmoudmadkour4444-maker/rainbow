// Developed by Mahmoud - @MCV_M
// Sidebar: Tito AI logo, nav (New chat, Chats, موادي, ملفاتي), Recents, Footer with profile.

"use client";

import { useEffect, useRef, useState } from "react";
import {
  Plus,
  MessageSquare,
  BookOpen,
  FolderClosed,
  X,
  LogOut,
  UserCircle2,
  Settings,
  History,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface RecentChat {
  id: string;
  title: string;
  updatedAt: number;
}

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelectRecent?: (chat: RecentChat) => void;
  onView?: (view: "chats" | "subjects" | "files") => void;
}

export function Sidebar({
  open,
  onClose,
  onNewChat,
  onSelectRecent,
  onView,
}: SidebarProps) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [recents, setRecents] = useState<RecentChat[]>([]);
  const fetchedUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user) {
      // Reset on logout — defer to avoid synchronous setState
      const id = setTimeout(() => {
        if (fetchedUidRef.current !== null) {
          fetchedUidRef.current = null;
          setRecents([]);
        }
      }, 0);
      return () => clearTimeout(id);
    }
    if (fetchedUidRef.current === user.uid) return;
    fetchedUidRef.current = user.uid;
    let cancelled = false;
    fetch("/api/chats")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const chats = (data.chats || []).map((c: any) => ({
          id: c.id,
          title: c.title || "محادثة جديدة",
          updatedAt: c.updatedAt || 0,
        }));
        setRecents(chats.slice(0, 8));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  const navItems: Array<{
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    accent?: boolean;
  }> = [
    {
      label: "محادثة جديدة",
      icon: <Plus size={16} />,
      onClick: () => {
        onNewChat();
        onClose();
      },
      accent: true,
    },
    {
      label: "محادثاتي",
      icon: <MessageSquare size={16} />,
      onClick: () => onView?.("chats"),
    },
    {
      label: "موادي",
      icon: <BookOpen size={16} />,
      onClick: () => onView?.("subjects"),
    },
    {
      label: "ملفاتي",
      icon: <FolderClosed size={16} />,
      onClick: () => onView?.("files"),
    },
  ];

  const SidebarInner = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center font-bold text-primary-foreground text-sm shadow-lg accent-glow">
            T
          </div>
          <div className="font-semibold text-base tracking-tight">Tito AI</div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded hover:bg-muted text-muted-foreground"
          aria-label="إغلاق"
        >
          <X size={16} />
        </button>
      </div>

      {/* Nav */}
      <nav className="px-2 space-y-0.5">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={item.onClick}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition group ${
              item.accent
                ? "bg-primary/15 text-primary hover:bg-primary/20"
                : "text-foreground/80 hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            <span className={item.accent ? "text-primary" : "text-muted-foreground group-hover:text-primary"}>
              {item.icon}
            </span>
            <span className="flex-1 text-start">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Separator */}
      <div className="my-3 mx-3 h-px bg-border" />

      {/* Recents */}
      <div className="flex-1 overflow-y-auto px-2">
        <div className="px-3 pb-2 text-xs text-muted-foreground flex items-center gap-1.5">
          <History size={12} /> الأحدث
        </div>
        {recents.length === 0 ? (
          <div className="px-3 py-2 text-xs text-muted-foreground/70">
            مفيش محادثات لسه
          </div>
        ) : (
          <div className="space-y-0.5">
            {recents.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  onSelectRecent?.(c);
                  onClose();
                }}
                className="w-full text-start px-3 py-1.5 rounded-md text-xs text-foreground/70 hover:bg-muted/60 hover:text-foreground truncate transition"
              >
                {c.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-auto px-2 py-3 border-t border-border">
        <div className="flex items-center gap-2">
          <button
            onClick={() => toast.info("الإعدادات هتكون قريبًا")}
            className="p-2 rounded-lg hover:bg-muted text-muted-foreground"
            aria-label="إعدادات"
          >
            <Settings size={16} />
          </button>
          <div className="ms-auto flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted/60 cursor-pointer transition">
            {user ? (
              <>
                <div className="w-7 h-7 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-semibold">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div className="text-xs">
                  <div className="font-medium leading-tight">{user.username}</div>
                  <div className="text-[10px] text-muted-foreground">مسجّل</div>
                </div>
                <button
                  onClick={async () => {
                    await logout();
                    toast.success("خرجت من الحساب");
                  }}
                  className="ms-1 p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-destructive"
                  aria-label="تسجيل خروج"
                  title="تسجيل خروج"
                >
                  <LogOut size={14} />
                </button>
              </>
            ) : (
              <>
                <UserCircle2 size={22} className="text-muted-foreground" />
                <div className="text-xs">
                  <div className="font-medium leading-tight">زائر</div>
                  <div className="text-[10px] text-muted-foreground">سجّل دخول للمزيد</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Desktop: persistent sidebar (lg+)
  // Mobile: Sheet drawer
  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 h-screen sticky top-0 bg-sidebar border-s border-border">
        {SidebarInner}
      </aside>

      {/* Mobile drawer */}
      <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
        <SheetContent side="right" className="w-[260px] sm:w-[300px] p-0 bg-sidebar border-s border-border">
          <SheetHeader className="sr-only">
            <SheetTitle>القائمة الجانبية</SheetTitle>
          </SheetHeader>
          {SidebarInner}
        </SheetContent>
      </Sheet>
    </>
  );
}
