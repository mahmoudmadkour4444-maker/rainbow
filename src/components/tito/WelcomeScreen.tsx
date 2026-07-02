// Developed by Mahmoud - @MCV_M
// Welcome / Empty State — top bar with new-chat + sidebar toggle, centered Tito logo + greeting.

"use client";

import { Menu, Plus, Sparkles, GraduationCap, Code2, Image as ImageIcon, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/auth-store";

interface WelcomeScreenProps {
  onOpenSidebar: () => void;
  onNewChat: () => void;
  onOpenAuth?: () => void;
}

export function WelcomeScreen({ onOpenSidebar, onNewChat, onOpenAuth }: WelcomeScreenProps) {
  const user = useAuthStore((s) => s.user);
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "صباح الخير" : hour < 18 ? "مساء الخير" : "مساء الخير";

  return (
    <div className="relative h-full flex flex-col">
      {/* Top bar — only on empty state per plan */}
      <header className="flex items-center justify-between px-3 sm:px-5 py-3">
        <button
          onClick={onNewChat}
          className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition"
          aria-label="محادثة جديدة"
          title="محادثة جديدة"
        >
          <Plus size={18} />
        </button>
        <div className="flex items-center gap-2">
          {!user && onOpenAuth && (
            <button
              onClick={onOpenAuth}
              className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition"
            >
              <Sparkles size={12} />
              <span>سجّل دخول</span>
            </button>
          )}
          <button
            onClick={onOpenSidebar}
            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition lg:hidden"
            aria-label="القائمة"
          >
            <Menu size={18} />
          </button>
        </div>
      </header>

      {/* Centered hero */}
      <div className="flex-1 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-xl"
        >
          {/* Logo */}
          <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary flex items-center justify-center font-bold text-primary-foreground text-2xl sm:text-3xl shadow-2xl accent-glow mb-5">
            T
          </div>

          {/* Greeting */}
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            {greeting}{user ? `، ${user.username}` : "!"} 👋
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base mb-6">
            أنا <span className="text-primary font-semibold">تيتو</span> — مساعدك الذكي للدراسة.
            اسألني أي حاجة، ارفع صورة لسؤال، أو خليني أبني لك مشروع كامل.
          </p>

          {/* Feature chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-6">
            {[
              { icon: GraduationCap, label: "شرح المواد" },
              { icon: ImageIcon, label: "حل من صورة" },
              { icon: Code2, label: "اكتب كود" },
              { icon: BookOpen, label: "تلخيص" },
            ].map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className="px-3 py-3 rounded-xl border border-border/60 bg-card/40 hover:bg-card/80 hover:border-primary/30 transition flex flex-col items-center gap-1.5"
              >
                <f.icon size={18} className="text-primary" />
                <span className="text-xs text-foreground/80">{f.label}</span>
              </motion.div>
            ))}
          </div>

          {/* Tip */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-xs text-primary">
            <Sparkles size={12} />
            <span>اكتب سؤالك تحت أو ارفع صورة — وانا أبدأ</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
