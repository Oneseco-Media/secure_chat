import { useState } from "react";
import { Redirect } from "wouter";
import Sidebar from "@/components/layout/Sidebar";
import ChatArea from "@/components/chat/ChatArea";
import { useAuth } from "@/lib/useAuth";
import { useWebSocket } from "@/lib/useWebSocket";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [activeConvoId, setActiveConvoId] = useState<string | null>(null);
  const { sendMessage, addListener, onlineUsers } = useWebSocket(user?.id ?? null);

  const { data: conversations = [] } = useQuery({
    queryKey: ["/api/conversations"],
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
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
      />
      <ChatArea
        conversationId={activeConvoId}
        conversations={conversations as any[]}
        sendMessage={sendMessage}
        addListener={addListener}
        onlineUsers={onlineUsers}
      />
    </div>
  );
}
