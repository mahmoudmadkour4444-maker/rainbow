// Developed by Mahmoud - @MCV_M
// Tito AI — main page. Composes Sidebar + Chat/Welcome + Composer + Workspace + Auth modal.
// Top bar (with logo + sidebar toggle) auto-hides once the chat starts (per plan).

"use client";

import { useEffect, useState } from "react";
import { Menu, Plus, PanelLeft, Sparkles } from "lucide-react";
import { Sidebar } from "@/components/tito/Sidebar";
import { WelcomeScreen } from "@/components/tito/WelcomeScreen";
import { ChatArea } from "@/components/tito/chat/ChatArea";
import { Composer } from "@/components/tito/chat/Composer";
import { AuthModal } from "@/components/tito/AuthModal";
import { WorkspacePanel } from "@/components/tito/workspace/WorkspacePanel";
import { useAuthStore } from "@/stores/auth-store";
import { useChatStore } from "@/stores/chat-store";
import { useWorkspaceStore } from "@/stores/workspace-store";
import type { WorkspaceFile } from "@/lib/types";
import { toast } from "sonner";

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [workspaceOpen, setWorkspaceOpen] = useState(false);

  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const fetchSession = useAuthStore((s) => s.fetchSession);

  const messages = useChatStore((s) => s.messages);
  const isSending = useChatStore((s) => s.isSending);
  const clearChat = useChatStore((s) => s.clearChat);
  const send = useChatStore((s) => s.send);

  const filesCount = useWorkspaceStore((s) => s.files.length);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const hasChat = messages.length > 0;

  const handleNewChat = () => {
    clearChat();
    setSidebarOpen(false);
  };

  const handleOpenFile = (f: WorkspaceFile) => {
    setWorkspaceOpen(true);
  };

  // Top bar shown only when there's an active chat (not on welcome screen which has its own)
  // Per plan: top bar visible on empty state, auto-hides once chat starts.
  // We show a minimal chat-top-bar instead (with new chat + sidebar toggle + workspace toggle)
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar (desktop persistent + mobile drawer) */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
      />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Chat top bar — appears only when chat is active (per plan: top bar auto-hides once chat starts) */}
        {hasChat && (
          <header className="flex items-center gap-2 px-3 sm:px-5 py-2.5 border-b border-border/60 bg-background/80 backdrop-blur z-10">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
              aria-label="القائمة"
            >
              <Menu size={16} />
            </button>
            <button
              onClick={handleNewChat}
              className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition"
              aria-label="محادثة جديدة"
              title="محادثة جديدة"
            >
              <Plus size={16} />
            </button>
            <div className="flex-1" />
            {filesCount > 0 && (
              <button
                onClick={() => setWorkspaceOpen(true)}
                className="text-xs flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition"
                title="مساحة العمل"
              >
                <PanelLeft size={12} />
                <span className="hidden sm:inline">مساحة العمل</span>
                <span className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded-full">
                  {filesCount}
                </span>
              </button>
            )}
            {!user && (
              <button
                onClick={() => {
                  setAuthMode("register");
                  setAuthOpen(true);
                }}
                className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition"
              >
                <Sparkles size={12} />
                <span>سجّل دخول</span>
              </button>
            )}
          </header>
        )}

        {/* Content: welcome or chat */}
        {!hasChat ? (
          <WelcomeScreen
            onOpenSidebar={() => setSidebarOpen(true)}
            onNewChat={handleNewChat}
            onOpenAuth={() => {
              setAuthMode("register");
              setAuthOpen(true);
            }}
          />
        ) : (
          <ChatArea
            messages={messages}
            isSending={isSending}
            onOpenFile={handleOpenFile}
          />
        )}

        {/* Composer */}
        <Composer onOpenWorkspace={() => setWorkspaceOpen(true)} />

        {/* Developer signature footer */}
        <footer className="text-center py-1.5 text-[10px] text-muted-foreground/60 border-t border-border/40">
          Developed by <span className="text-primary/80 font-medium">Mahmoud</span> ·{" "}
          <a
            href="https://t.me/MCV_M"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary underline underline-offset-2"
            dir="ltr"
          >
            @MCV_M
          </a>
        </footer>
      </div>

      {/* Workspace panel */}
      <WorkspacePanel open={workspaceOpen} onOpenChange={setWorkspaceOpen} />

      {/* Auth modal */}
      <AuthModal
        open={authOpen}
        onOpenChange={setAuthOpen}
        initialMode={authMode}
      />
    </div>
  );
}
