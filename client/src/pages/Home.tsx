import { useState } from "react";
import { Redirect } from "wouter";
import Sidebar from "@/components/layout/Sidebar";
import ChatArea from "@/components/chat/ChatArea";
import { useAuth } from "@/lib/useAuth";
import { useWebSocket } from "@/lib/useWebSocket";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Shield } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [activeConvoId, setActiveConvoId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { sendMessage, addListener, onlineUsers } = useWebSocket(user?.id ?? null);

  const { data: conversations = [] } = useQuery({
    queryKey: ["/api/conversations"],
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background noise-bg">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-card border border-border/50 flex items-center justify-center glow-border">
            <Shield className="w-7 h-7 text-primary/50" strokeWidth={1.5} />
          </div>
          <Loader2 className="w-5 h-5 animate-spin text-primary/40" />
          <span className="text-[10px] font-mono text-muted-foreground/30 uppercase tracking-[0.3em]">
            Establishing connection
          </span>
        </motion.div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/auth" />;
  }

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden text-foreground">
      <Sidebar
        activeConvoId={activeConvoId}
        onSelectConvo={setActiveConvoId}
        onlineUsers={onlineUsers}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <ChatArea
        conversationId={activeConvoId}
        conversations={conversations as any[]}
        sendMessage={sendMessage}
        addListener={addListener}
        onlineUsers={onlineUsers}
        onOpenSidebar={() => setSidebarOpen(true)}
      />
    </div>
  );
}
