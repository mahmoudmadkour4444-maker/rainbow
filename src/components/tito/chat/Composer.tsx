// Developed by Mahmoud - @MCV_M
// Composer (input bar) — pill-shaped, sticky bottom.
// - "+" button (left) for file attachment (any type, but only images processed as vision)
// - Mode dropdown (speed / deep / tito)
// - Model dropdown
// - Circular send button (right)
// - Tito mode toggle banner appears above when active.

"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, ArrowUp, X, Image as ImageIcon, Sparkles, Rocket } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useChatStore, pickVisionModel } from "@/stores/chat-store";
import { useAuthStore } from "@/stores/auth-store";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { ModelSelector } from "./ModelSelector";
import { ModeSelector } from "./ModeSelector";
import { toast } from "sonner";
import { generateFingerprint } from "@/lib/fingerprint";

interface Attachment {
  name: string;
  type: string;
  dataUrl: string;
  size: number;
}

interface ComposerProps {
  onOpenWorkspace?: () => void;
}

const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4MB

export function Composer({ onOpenWorkspace }: ComposerProps) {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [titoMode, setTitoMode] = useState(false);
  const [fpHash, setFpHash] = useState<string>("");
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const send = useChatStore((s) => s.send);
  const isSending = useChatStore((s) => s.isSending);
  const setModelId = useChatStore((s) => s.setModelId);
  const user = useAuthStore((s) => s.user);
  const pushLog = useWorkspaceStore((s) => s.pushLog);

  // Auto-resize textarea
  useEffect(() => {
    if (taRef.current) {
      taRef.current.style.height = "auto";
      taRef.current.style.height = Math.min(taRef.current.scrollHeight, 200) + "px";
    }
  }, [text]);

  // Compute fingerprint once per session (used to detect device-limit edge cases)
  useEffect(() => {
    generateFingerprint().then((fp) => {
      if (fp) setFpHash(fp.hash);
    });
  }, []);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const incoming: Attachment[] = [];
    for (const f of Array.from(files)) {
      // For images: read as data URL for vision
      if (f.type.startsWith("image/")) {
        if (f.size > MAX_IMAGE_BYTES) {
          toast.error(`${f.name} أكبر من 4MB — صغّرها الأول`);
          continue;
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result as string);
          r.onerror = reject;
          r.readAsDataURL(f);
        });
        incoming.push({ name: f.name, type: "image", dataUrl, size: f.size });
      } else {
        // Non-image attachment: read as text if small, otherwise just show name
        if (f.size < 50_000) {
          const text = await f.text();
          // Append a synthetic message snippet so the model can see the content
          setText((t) =>
            (t + (t ? "\n\n" : "") + `[ملف مرفق: ${f.name}]\n\`\`\`\n${text.slice(0, 8000)}\n\`\`\``).trim()
          );
        } else {
          toast.info(`${f.name} كبير — ارفع جزء منه`);
        }
      }
    }
    if (incoming.length > 0) {
      setAttachments((a) => [...a, ...incoming]);
      // Auto-switch to a vision-capable model
      const vm = pickVisionModel(!!user);
      if (vm) setModelId(vm.id);
    }
  };

  const removeAttachment = (i: number) => {
    setAttachments((a) => a.filter((_, idx) => idx !== i));
  };

  const handleSend = async () => {
    const trimmed = text.trim();
    if ((!trimmed && attachments.length === 0) || isSending) return;

    // If images attached, route as vision — message text describes the task
    const images = attachments
      .filter((a) => a.type === "image")
      .map((a) => a.dataUrl);
    const finalText = trimmed || (images.length ? "حلّل الصورة دي واشرحها." : "");

    await send({
      text: finalText,
      images,
      isTitoMode: titoMode,
    });
    setText("");
    setAttachments([]);
    pushLog("info", `User sent message (${finalText.length} chars, ${images.length} images)`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="sticky bottom-0 z-20 px-2 sm:px-4 pb-3 pt-2 bg-gradient-to-t from-background via-background/95 to-transparent">
      <div className="max-w-3xl mx-auto">
        {/* Tito mode banner */}
        <AnimatePresence>
          {titoMode && (
            <motion.div
              initial={{ opacity: 0, y: 10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: 10, height: 0 }}
              className="mb-2 px-3 py-2 rounded-xl border border-primary/30 bg-primary/10 text-xs text-primary-foreground/90 flex items-center gap-2"
            >
              <Rocket size={14} className="text-primary" />
              <span className="text-primary">
                <b>Tito Mode</b> — هيخطط ويبني المشروع كامل ملف ملف. اسأل بوضوح.
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tip banner above composer (welcome hint) */}
        <div className="mb-1.5 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground/80">
          <Sparkles size={11} className="text-primary" />
          <span>تيتو بيتكلم عربي — اكتب سؤالك عادي أو ارفع صورة</span>
        </div>

        {/* Attachments preview */}
        {attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {attachments.map((a, i) => (
              <div
                key={i}
                className="relative group w-16 h-16 rounded-lg overflow-hidden border border-border bg-muted"
              >
                <img
                  src={a.dataUrl}
                  alt={a.name}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => removeAttachment(i)}
                  className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-background/80 backdrop-blur flex items-center justify-center hover:bg-background"
                  aria-label="إزالة"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* The pill composer */}
        <div className="pill-composer p-1.5 sm:p-2 flex items-end gap-1.5">
          {/* + button (attach) */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="shrink-0 w-9 h-9 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground text-muted-foreground transition flex items-center justify-center"
            aria-label="إرفاق ملف"
          >
            <Plus size={18} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
            accept="image/*,.pdf,.txt,.md,.js,.ts,.tsx,.jsx,.py,.json,.css,.html"
          />

          {/* Textarea */}
          <textarea
            ref={taRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder={titoMode ? "اتفضل: اسأل تيتو يبني مشروع كامل..." : "اكتب رسالتك لـ تيتو..."}
            className="flex-1 bg-transparent resize-none outline-none text-sm leading-relaxed py-2 px-1 max-h-[200px] min-h-[36px] placeholder:text-muted-foreground/70"
            dir="auto"
          />

          {/* Mode + Model selectors (hidden on small screens, shown above on mobile via dropdown) */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <ModeSelector titoMode={titoMode} onChangeTito={setTitoMode} />
            <ModelSelector />
          </div>

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={isSending || (!text.trim() && attachments.length === 0)}
            className="shrink-0 w-9 h-9 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center"
            aria-label="إرسال"
          >
            <ArrowUp size={18} />
          </button>
        </div>

        {/* Mobile-only mode/model row */}
        <div className="sm:hidden mt-2 flex items-center gap-1.5">
          <ModeSelector titoMode={titoMode} onChangeTito={setTitoMode} />
          <ModelSelector />
          <button
            onClick={onOpenWorkspace}
            className="ms-auto text-xs text-muted-foreground hover:text-primary"
          >
            مساحة العمل →
          </button>
        </div>
      </div>
    </div>
  );
}
