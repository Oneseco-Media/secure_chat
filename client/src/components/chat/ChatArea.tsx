import { useState, useRef, useEffect } from "react";
import { Send, Lock, Shield, Menu, ArrowDown, Paperclip, X, FileText, Download, Image as ImageIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  onOpenSidebar: () => void;
}

function formatDateSeparator(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return date.toLocaleDateString([], { weekday: "long" });
  return date.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

function groupMessagesByDate(messages: any[]) {
  const groups: { date: string; messages: any[] }[] = [];
  let currentDate = "";
  for (const msg of messages) {
    const msgDate = msg.createdAt ? new Date(msg.createdAt).toDateString() : new Date().toDateString();
    if (msgDate !== currentDate) {
      currentDate = msgDate;
      groups.push({ date: msg.createdAt || new Date().toISOString(), messages: [msg] });
    } else {
      groups[groups.length - 1].messages.push(msg);
    }
  }
  return groups;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function isImageType(type: string) {
  return type?.startsWith("image/");
}

const colorFromName = (name: string) => {
  const colors = [
    "from-cyan-500/20 to-blue-600/20",
    "from-violet-500/20 to-purple-600/20",
    "from-emerald-500/20 to-teal-600/20",
    "from-amber-500/20 to-orange-600/20",
    "from-rose-500/20 to-pink-600/20",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

function FilePreview({ file, onRemove }: { file: File; onRemove: () => void }) {
  const isImage = file.type.startsWith("image/");
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (isImage) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file, isImage]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="relative bg-card/80 border border-border/40 rounded-xl p-2 flex items-center gap-3 backdrop-blur-sm"
    >
      {isImage && preview ? (
        <img src={preview} alt={file.name} className="w-14 h-14 rounded-lg object-cover border border-border/30" />
      ) : (
        <div className="w-14 h-14 rounded-lg bg-background/60 border border-border/30 flex items-center justify-center">
          <FileText className="w-6 h-6 text-primary/50" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate text-foreground/80">{file.name}</p>
        <p className="text-[10px] text-muted-foreground/50 font-mono">{formatFileSize(file.size)}</p>
      </div>
      <button
        onClick={onRemove}
        className="shrink-0 w-7 h-7 rounded-full bg-background/60 hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
        data-testid="button-remove-file"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

function MessageFileDisplay({ msg, isMe }: { msg: any; isMe: boolean }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [lightbox, setLightbox] = useState(false);

  if (!msg.fileUrl) return null;

  if (isImageType(msg.fileType)) {
    return (
      <>
        <div className="mt-1.5 relative group cursor-pointer" onClick={() => setLightbox(true)} data-testid={`image-message-${msg.id}`}>
          <img
            src={msg.fileUrl}
            alt={msg.fileName}
            className={`max-w-[280px] max-h-[280px] rounded-xl object-cover border border-border/20 transition-opacity ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImageLoaded(true)}
          />
          {!imageLoaded && (
            <div className="w-[200px] h-[150px] rounded-xl bg-background/30 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-primary/30" />
            </div>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100">
            <ImageIcon className="w-6 h-6 text-white drop-shadow" />
          </div>
        </div>

        <AnimatePresence>
          {lightbox && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setLightbox(false)}
            >
              <motion.img
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                src={msg.fileUrl}
                alt={msg.fileName}
                className="max-w-full max-h-full object-contain rounded-xl"
                onClick={(e) => e.stopPropagation()}
              />
              <button
                onClick={() => setLightbox(false)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                data-testid="button-close-lightbox"
              >
                <X className="w-5 h-5" />
              </button>
              <a
                href={msg.fileUrl}
                download={msg.fileName}
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-4 right-4 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm flex items-center gap-2 transition-colors"
                data-testid="link-download-image"
              >
                <Download className="w-4 h-4" /> Download
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <a
      href={msg.fileUrl}
      download={msg.fileName}
      className={`mt-1.5 flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
        isMe
          ? 'bg-black/10 border-white/10 hover:bg-black/20'
          : 'bg-background/40 border-border/30 hover:bg-background/60'
      }`}
      onClick={(e) => e.stopPropagation()}
      data-testid={`link-file-${msg.id}`}
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
        isMe ? 'bg-black/20' : 'bg-card'
      }`}>
        <FileText className={`w-5 h-5 ${isMe ? 'text-white/60' : 'text-primary/50'}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-xs font-medium truncate ${isMe ? 'text-white/90' : 'text-foreground/80'}`}>
          {msg.fileName}
        </p>
        <p className={`text-[10px] font-mono ${isMe ? 'text-white/40' : 'text-muted-foreground/40'}`}>
          {formatFileSize(msg.fileSize || 0)}
        </p>
      </div>
      <Download className={`w-4 h-4 shrink-0 ${isMe ? 'text-white/40' : 'text-muted-foreground/40'}`} />
    </a>
  );
}

export default function ChatArea({ conversationId, conversations, sendMessage, addListener, onlineUsers, onOpenSidebar }: ChatAreaProps) {
  const { user } = useAuth();
  const [inputText, setInputText] = useState("");
  const [localMessages, setLocalMessages] = useState<any[]>([]);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convo = conversations?.find((c: any) => c.conversationId === conversationId);
  const otherUser = convo?.otherUser;

  const { data: serverMessages = [] } = useQuery({
    queryKey: [`/api/conversations/${conversationId}/messages`],
    enabled: !!conversationId,
  });

  useEffect(() => {
    setLocalMessages([]);
    setPendingFile(null);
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

  const messageGroups = groupMessagesByDate(allMessages);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distFromBottom < 150) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [allMessages.length]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 200);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("File size must be under 10 MB");
        return;
      }
      setPendingFile(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const uploadAndSendFile = async () => {
    if (!pendingFile || !conversationId) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", pendingFile);
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!uploadRes.ok) throw new Error("Upload failed");
      const fileData = await uploadRes.json();

      const msgRes = await apiRequest("POST", "/api/messages/file", {
        conversationId,
        content: inputText || "",
        ...fileData,
      });
      const msg = await msgRes.json();
      setLocalMessages(prev => {
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setPendingFile(null);
      setInputText("");
      if (inputRef.current) inputRef.current.style.height = "auto";
    } catch (err) {
      console.error("File upload failed:", err);
      alert("Failed to upload file. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) return;

    if (pendingFile) {
      await uploadAndSendFile();
      return;
    }

    if (!inputText.trim() || !conversationId) return;
    sendMessage(conversationId, inputText);
    setInputText("");
    if (inputRef.current) inputRef.current.style.height = "auto";
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  };

  if (!conversationId || !otherUser) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background text-muted-foreground relative noise-bg hex-pattern">
        <button
          onClick={onOpenSidebar}
          className="absolute top-4 left-4 md:hidden text-muted-foreground hover:text-foreground p-2 rounded-lg hover:bg-card transition-colors"
          data-testid="button-open-sidebar-empty"
        >
          <Menu className="w-5 h-5" />
        </button>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center"
        >
          <div className="relative mb-6">
            <div className="w-24 h-24 rounded-3xl bg-card border border-border/50 flex items-center justify-center glow-border animate-float">
              <Shield className="w-10 h-10 text-primary/30" strokeWidth={1} />
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-card border border-border/50 flex items-center justify-center">
              <Lock className="w-4 h-4 text-primary/40" strokeWidth={1.5} />
            </div>
          </div>
          <h2 className="text-lg font-medium mb-2 tracking-wide" data-testid="text-empty-state">
            Select a channel
          </h2>
          <p className="text-xs text-muted-foreground/40 font-mono tracking-wider">
            All transmissions are encrypted
          </p>
        </motion.div>
      </div>
    );
  }

  const isOnline = onlineUsers.has(otherUser.id) || otherUser.status === 'online';

  return (
    <div className="flex-1 flex flex-col h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 hex-pattern pointer-events-none opacity-30" />

      <header className="h-[60px] border-b border-border/50 bg-card/60 backdrop-blur-xl flex items-center justify-between px-4 md:px-6 z-10 relative">
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/10 to-transparent" />
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSidebar}
            className="md:hidden text-muted-foreground hover:text-foreground p-1.5 rounded-lg hover:bg-background/50 transition-colors mr-1"
            data-testid="button-open-sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="relative">
            <Avatar className="h-9 w-9 border border-border/50">
              <AvatarFallback className={`bg-gradient-to-br ${colorFromName(otherUser.displayName)} text-xs font-bold text-foreground/80`}>
                {otherUser.displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-card transition-all ${
              isOnline ? 'bg-primary shadow-[0_0_6px_hsl(185_80%_55%_/_0.6)]' : 'bg-muted-foreground/40'
            }`} />
          </div>
          <div>
            <h2 className="font-semibold text-sm tracking-wide" data-testid="text-chat-username">{otherUser.displayName}</h2>
            <div className="flex items-center gap-1.5 text-[10px] font-mono tracking-wider">
              <span className={isOnline ? 'text-primary' : 'text-muted-foreground/50'}>
                {isOnline ? 'ONLINE' : 'OFFLINE'}
              </span>
              <span className="text-muted-foreground/20">·</span>
              <span className="text-muted-foreground/30 flex items-center gap-1">
                <Lock className="w-2.5 h-2.5" /> E2E
              </span>
            </div>
          </div>
        </div>
      </header>

      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 md:px-6 py-4 z-10 relative"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center my-6"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card/60 text-primary/60 text-[10px] font-mono border border-border/40 tracking-wider backdrop-blur-sm">
            <Lock className="w-3 h-3" /> END-TO-END ENCRYPTED
          </span>
        </motion.div>

        {messageGroups.map((group, gi) => (
          <div key={gi}>
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-border/30" />
              <span className="text-[9px] font-mono text-muted-foreground/30 uppercase tracking-[0.2em]">
                {formatDateSeparator(group.date)}
              </span>
              <div className="flex-1 h-px bg-border/30" />
            </div>

            <div className="space-y-3">
              {group.messages.map((msg: any, mi: number) => {
                const isMe = msg.senderId === user?.id;
                const prevMsg = mi > 0 ? group.messages[mi - 1] : null;
                const isConsecutive = prevMsg && prevMsg.senderId === msg.senderId;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${isConsecutive ? 'mt-0.5' : ''}`}
                  >
                    <div className={`max-w-[75%] md:max-w-[65%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                      <div className={`rounded-2xl px-4 py-2.5 ${
                        isMe
                          ? 'msg-bubble-sent text-primary-foreground rounded-tr-md'
                          : 'msg-bubble-received rounded-tl-md'
                      }`}>
                        {msg.content && <p className="text-[13px] leading-relaxed">{msg.content}</p>}
                        <MessageFileDisplay msg={msg} isMe={isMe} />
                      </div>
                      {!isConsecutive && (
                        <div className={`flex items-center gap-1.5 mt-1 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                          <span className="text-[9px] text-muted-foreground/30 font-mono tabular-nums">
                            {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'now'}
                          </span>
                          {isMe && <Lock className="w-2.5 h-2.5 text-primary/40" />}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToBottom}
            className="absolute bottom-24 right-6 z-20 w-9 h-9 rounded-full bg-card border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition-all shadow-lg"
            data-testid="button-scroll-to-bottom"
          >
            <ArrowDown className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      <div className="px-4 md:px-6 py-3 bg-card/60 backdrop-blur-xl border-t border-border/40 z-10 relative">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/10 to-transparent" />

        <AnimatePresence>
          {pendingFile && (
            <div className="max-w-4xl mx-auto mb-2">
              <FilePreview file={pendingFile} onRemove={() => setPendingFile(null)} />
            </div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSend} className="flex items-end gap-2 max-w-4xl mx-auto">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*,.pdf,.txt,.csv,.zip,.doc,.docx"
            onChange={handleFileSelect}
            data-testid="input-file"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0 h-11 w-11 rounded-2xl text-muted-foreground/50 hover:text-primary hover:bg-primary/5 transition-all"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            data-testid="button-attach-file"
          >
            <Paperclip className="w-4.5 h-4.5" />
          </Button>
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={inputText}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder={pendingFile ? "Add a caption..." : "Type a message..."}
              rows={1}
              className="w-full bg-background/50 border border-border/40 rounded-2xl px-4 py-3 pr-10 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-primary/30 transition-all duration-300 placeholder:text-muted-foreground/30 font-sans min-h-[44px] max-h-[120px]"
              data-testid="input-message"
            />
            <div className="absolute right-3 bottom-3 text-primary/20">
              <Lock className="w-3.5 h-3.5" />
            </div>
          </div>
          <Button
            type="submit"
            size="icon"
            className="shrink-0 h-11 w-11 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_hsl(185_80%_55%_/_0.2)] hover:shadow-[0_0_25px_hsl(185_80%_55%_/_0.35)] transition-all duration-300 disabled:opacity-30 disabled:shadow-none"
            disabled={(!inputText.trim() && !pendingFile) || uploading}
            data-testid="button-send"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
