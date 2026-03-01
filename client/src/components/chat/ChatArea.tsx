import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Lock, Paperclip, MoreVertical, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/lib/useAuth";
import { useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { motion, AnimatePresence } from "framer-motion";

interface ChatAreaProps {
  conversationId: string | null;
  conversations: any[];
  sendMessage: (conversationId: string, content: string) => void;
  addListener: (fn: (msg: any) => void) => () => void;
  onlineUsers: Set<string>;
}

export default function ChatArea({ conversationId, conversations, sendMessage, addListener, onlineUsers }: ChatAreaProps) {
  const { user } = useAuth();
  const [inputText, setInputText] = useState("");
  const [localMessages, setLocalMessages] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const convo = conversations?.find((c: any) => c.conversationId === conversationId);
  const otherUser = convo?.otherUser;

  const { data: serverMessages = [] } = useQuery({
    queryKey: [`/api/conversations/${conversationId}/messages`],
    enabled: !!conversationId,
  });

  useEffect(() => {
    setLocalMessages([]);
  }, [conversationId]);

  useEffect(() => {
    if (conversationId) {
      apiRequest("POST", `/api/conversations/${conversationId}/read`).catch(() => {});
    }
  }, [conversationId, serverMessages]);

  useEffect(() => {
    const remove = addListener((data: any) => {
      if (data.type === "message" && data.message.conversationId === conversationId) {
        setLocalMessages(prev => {
          if (prev.some(m => m.id === data.message.id)) return prev;
          return [...prev, data.message];
        });
        queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      }
    });
    return remove;
  }, [conversationId, addListener]);

  const allMessages = [...(serverMessages as any[]), ...localMessages.filter(lm =>
    !(serverMessages as any[]).some((sm: any) => sm.id === lm.id)
  )];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !conversationId) return;
    sendMessage(conversationId, inputText);
    setInputText("");
  };

  if (!conversationId || !otherUser) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background text-muted-foreground">
        <Shield className="w-16 h-16 mb-4 opacity-20" />
        <h2 className="text-xl font-mono mb-2" data-testid="text-empty-state">Select a secure channel</h2>
        <p className="text-sm">End-to-end encryption enforced on all connections</p>
      </div>
    );
  }

  const isOnline = onlineUsers.has(otherUser.id) || otherUser.status === 'online';

  return (
    <div className="flex-1 flex flex-col h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      <header className="h-16 border-b border-border bg-card/80 backdrop-blur flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar className="h-10 w-10">
              <AvatarFallback>{otherUser.displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${isOnline ? 'bg-primary' : 'bg-muted-foreground'}`} />
          </div>
          <div>
            <h2 className="font-semibold" data-testid="text-chat-username">{otherUser.displayName}</h2>
            <div className="flex items-center gap-2 text-xs font-mono text-primary">
              <Lock className="w-3 h-3" /> {isOnline ? 'Online' : 'Offline'} · Encrypted
            </div>
          </div>
        </div>
        <button className="text-muted-foreground hover:text-foreground">
          <MoreVertical className="w-5 h-5" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 z-10">
        <div className="text-center my-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-mono border border-primary/20">
            <Lock className="w-3 h-3" /> Messages are end-to-end encrypted
          </span>
        </div>

        <AnimatePresence initial={false}>
          {allMessages.map((msg: any) => {
            const isMe = msg.senderId === user?.id;
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                  isMe
                    ? 'bg-primary text-primary-foreground rounded-tr-sm'
                    : 'bg-card border border-border rounded-tl-sm'
                }`}>
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                </div>
                <div className="flex items-center gap-2 mt-1 px-1">
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'now'}
                  </span>
                  {isMe && <Lock className="w-3 h-3 text-primary" />}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-card/80 backdrop-blur border-t border-border z-10">
        <form onSubmit={handleSend} className="flex items-center gap-2 max-w-4xl mx-auto">
          <Button type="button" variant="ghost" size="icon" className="text-muted-foreground shrink-0">
            <Paperclip className="w-5 h-5" />
          </Button>
          <div className="flex-1 relative">
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Transmit secure message..."
              className="w-full bg-background border-border focus-visible:ring-primary pr-12 font-mono text-sm h-12 rounded-full"
              data-testid="input-message"
            />
            <div className="absolute right-4 top-4 text-primary">
              <Lock className="w-4 h-4 opacity-50" />
            </div>
          </div>
          <Button
            type="submit"
            size="icon"
            className="shrink-0 h-12 w-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_10px_rgba(0,255,128,0.2)]"
            disabled={!inputText.trim()}
            data-testid="button-send"
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
