import { useState } from "react";
import { Search, Key, LogOut, UserPlus, Loader2, X, Shield, MessageSquarePlus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { motion, AnimatePresence } from "framer-motion";

interface SidebarProps {
  activeConvoId: string | null;
  onSelectConvo: (id: string) => void;
  onlineUsers: Set<string>;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ activeConvoId, onSelectConvo, onlineUsers, isOpen, onClose }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);
  const { user, logout } = useAuth();

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ["/api/conversations"],
    enabled: !!user,
  });

  const { data: searchResults = [] } = useQuery({
    queryKey: ["/api/users/search", searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) return [];
      const res = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`, { credentials: "include" });
      return res.json();
    },
    enabled: isSearchingUsers && searchQuery.length > 0,
  });

  const startConvo = useMutation({
    mutationFn: async (targetUserId: string) => {
      const res = await apiRequest("POST", "/api/conversations/start", { targetUserId });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      onSelectConvo(data.conversationId);
      setIsSearchingUsers(false);
      setSearchQuery("");
      onClose();
    },
  });

  const handleSelectConvo = (id: string) => {
    onSelectConvo(id);
    onClose();
  };

  const initials = (name: string) => name.slice(0, 2).toUpperCase();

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

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed md:relative z-50 md:z-auto
        w-[300px] md:w-80 h-screen
        border-r border-border bg-card/95 backdrop-blur-xl
        flex flex-col flex-shrink-0
        transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        noise-bg
      `}>
        <div className="p-4 border-b border-border/60 flex items-center justify-between relative">
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent" />
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="h-10 w-10 border border-primary/20 glow-border">
                <AvatarFallback className={`bg-gradient-to-br ${colorFromName(user?.displayName || "")} text-primary text-xs font-bold`}>
                  {initials(user?.displayName || "ME")}
                </AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-card bg-primary shadow-[0_0_6px_hsl(185_80%_55%_/_0.6)]" />
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-sm tracking-wide">{user?.displayName}</span>
              <span className="text-[9px] text-primary/80 font-mono flex items-center gap-1 tracking-wider">
                <Key className="w-2.5 h-2.5" /> ENCRYPTED
              </span>
            </div>
          </div>
          <div className="flex gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-primary hover:bg-primary/5 h-8 w-8 rounded-lg transition-all duration-200"
              onClick={() => { setIsSearchingUsers(!isSearchingUsers); setSearchQuery(""); }}
              data-testid="button-new-chat"
            >
              {isSearchingUsers ? <X className="w-4 h-4" /> : <MessageSquarePlus className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/5 h-8 w-8 rounded-lg transition-all duration-200"
              onClick={() => logout.mutate()}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="p-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
            <Input
              placeholder={isSearchingUsers ? "Find people..." : "Filter channels..."}
              className="pl-9 bg-background/40 border-border/40 font-mono text-xs h-9 rounded-xl focus-visible:ring-primary/30 focus-visible:border-primary/30 transition-all duration-300 placeholder:text-muted-foreground/30"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {isSearchingUsers && searchQuery.length > 0 ? (
              <motion.div
                key="search"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="px-4 py-2 text-[9px] font-mono uppercase tracking-[0.3em] text-muted-foreground/50">
                  Results
                </div>
                {(searchResults as any[]).map((u: any, i: number) => (
                  <motion.button
                    key={u.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => startConvo.mutate(u.id)}
                    className="w-full p-3 px-4 flex items-center gap-3 transition-all duration-200 hover:bg-primary/[0.04] group"
                    data-testid={`button-start-convo-${u.id}`}
                  >
                    <div className="relative">
                      <Avatar className="h-10 w-10 border border-border/50">
                        <AvatarFallback className={`bg-gradient-to-br ${colorFromName(u.displayName)} text-xs font-bold text-foreground/80`}>
                          {initials(u.displayName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-card ${
                        onlineUsers.has(u.id) ? 'bg-primary shadow-[0_0_6px_hsl(185_80%_55%_/_0.6)]' : 'bg-muted-foreground/40'
                      }`} />
                    </div>
                    <div className="flex-1 text-left">
                      <span className="font-medium text-sm text-foreground/90 group-hover:text-foreground transition-colors">{u.displayName}</span>
                      <div className="text-[10px] font-mono text-muted-foreground/50">@{u.username}</div>
                    </div>
                    <UserPlus className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                  </motion.button>
                ))}
                {(searchResults as any[]).length === 0 && (
                  <div className="px-4 py-8 text-center">
                    <Search className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground/40 font-mono">No users found</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="conversations"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="px-4 py-2 text-[9px] font-mono uppercase tracking-[0.3em] text-muted-foreground/50 flex items-center gap-2">
                  <Shield className="w-2.5 h-2.5" /> Channels
                </div>

                {isLoading && (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-5 h-5 animate-spin text-primary/40" />
                  </div>
                )}

                {(conversations as any[])
                  .filter((c: any) => {
                    if (!searchQuery) return true;
                    return c.otherUser.displayName.toLowerCase().includes(searchQuery.toLowerCase());
                  })
                  .map((c: any, i: number) => {
                    const isActive = activeConvoId === c.conversationId;
                    const isUserOnline = onlineUsers.has(c.otherUser.id) || c.otherUser.status === 'online';
                    return (
                      <motion.button
                        key={c.conversationId}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        onClick={() => handleSelectConvo(c.conversationId)}
                        className={`w-full p-3 px-4 flex items-center gap-3 transition-all duration-200 relative group ${
                          isActive
                            ? 'bg-primary/[0.06]'
                            : 'hover:bg-primary/[0.03]'
                        }`}
                        data-testid={`button-convo-${c.conversationId}`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="active-indicator"
                            className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-primary shadow-[0_0_8px_hsl(185_80%_55%_/_0.5)]"
                          />
                        )}
                        <div className="relative">
                          <Avatar className={`h-11 w-11 border ${isActive ? 'border-primary/30' : 'border-border/40'} transition-colors`}>
                            <AvatarFallback className={`bg-gradient-to-br ${colorFromName(c.otherUser.displayName)} text-xs font-bold text-foreground/80`}>
                              {initials(c.otherUser.displayName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-card transition-all ${
                            isUserOnline ? 'bg-primary shadow-[0_0_6px_hsl(185_80%_55%_/_0.6)]' : 'bg-muted-foreground/40'
                          }`} />
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <span className={`font-medium text-sm transition-colors ${isActive ? 'text-foreground' : 'text-foreground/80'}`}>
                              {c.otherUser.displayName}
                            </span>
                            {c.lastMessage && (
                              <span className="text-[9px] text-muted-foreground/40 font-mono tabular-nums">
                                {new Date(c.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] text-muted-foreground/50 truncate block max-w-[150px]">
                              {c.lastMessage?.content || "Start conversation"}
                            </span>
                            {c.unreadCount > 0 && (
                              <span className="bg-primary text-primary-foreground text-[9px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 ml-2 shrink-0 shadow-[0_0_8px_hsl(185_80%_55%_/_0.4)]">
                                {c.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}

                {!isLoading && (conversations as any[]).length === 0 && (
                  <div className="px-4 py-12 text-center">
                    <MessageSquarePlus className="w-10 h-10 text-muted-foreground/15 mx-auto mb-3" />
                    <p className="text-xs text-muted-foreground/40 mb-1">No conversations yet</p>
                    <p className="text-[10px] text-muted-foreground/25 font-mono">
                      Tap + to find someone
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="p-3 border-t border-border/40">
          <div className="flex items-center justify-center gap-3 text-muted-foreground/20 font-mono text-[8px] uppercase tracking-[0.2em]">
            <div className="w-1 h-1 rounded-full bg-primary/40 animate-pulse" />
            CipherChat v2.0
          </div>
        </div>
      </aside>
    </>
  );
}
