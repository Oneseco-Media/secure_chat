import { useState } from "react";
import { Search, Settings, ShieldAlert, Key, LogOut, UserPlus, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface SidebarProps {
  activeConvoId: string | null;
  onSelectConvo: (id: string) => void;
  onlineUsers: Set<string>;
}

export default function Sidebar({ activeConvoId, onSelectConvo, onlineUsers }: SidebarProps) {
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
    },
  });

  const initials = (name: string) => name.slice(0, 2).toUpperCase();

  return (
    <aside className="w-80 h-screen border-r border-border bg-card flex flex-col flex-shrink-0">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border-2 border-primary/20">
            <AvatarFallback className="bg-background text-primary">{initials(user?.displayName || "ME")}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">{user?.displayName}</span>
            <span className="text-[10px] text-primary font-mono flex items-center gap-1">
              <Key className="w-3 h-3" /> E2E Active
            </span>
          </div>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="text-muted-foreground h-8 w-8" onClick={() => setIsSearchingUsers(!isSearchingUsers)} data-testid="button-new-chat">
            <UserPlus className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground h-8 w-8" onClick={() => logout.mutate()} data-testid="button-logout">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="p-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input
            placeholder={isSearchingUsers ? "Search users..." : "Filter conversations..."}
            className="pl-9 bg-background border-border/50 font-mono text-xs focus-visible:ring-primary h-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {}}
            data-testid="input-search"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {isSearchingUsers && searchQuery.length > 0 ? (
          <>
            <div className="px-4 pb-2 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              Search Results
            </div>
            {(searchResults as any[]).map((u: any) => (
              <button
                key={u.id}
                onClick={() => startConvo.mutate(u.id)}
                className="w-full p-3 px-4 flex items-center gap-3 transition-colors hover:bg-background/50"
                data-testid={`button-start-convo-${u.id}`}
              >
                <div className="relative">
                  <Avatar className="h-12 w-12 border border-border">
                    <AvatarFallback>{initials(u.displayName)}</AvatarFallback>
                  </Avatar>
                  <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${
                    onlineUsers.has(u.id) ? 'bg-primary' : 'bg-muted-foreground'
                  }`} />
                </div>
                <div className="flex-1 text-left">
                  <span className="font-medium text-sm text-foreground">{u.displayName}</span>
                  <div className="text-xs font-mono text-muted-foreground">@{u.username}</div>
                </div>
              </button>
            ))}
            {(searchResults as any[]).length === 0 && (
              <div className="px-4 text-xs text-muted-foreground">No users found</div>
            )}
          </>
        ) : (
          <>
            <div className="px-4 pb-2 text-[10px] font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <ShieldAlert className="w-3 h-3" /> Secure Channels
            </div>

            {isLoading && (
              <div className="flex justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            )}

            {(conversations as any[])
              .filter((c: any) => {
                if (!searchQuery) return true;
                return c.otherUser.displayName.toLowerCase().includes(searchQuery.toLowerCase());
              })
              .map((c: any) => (
              <button
                key={c.conversationId}
                onClick={() => onSelectConvo(c.conversationId)}
                className={`w-full p-3 px-4 flex items-center gap-3 transition-colors hover:bg-background/50 ${
                  activeConvoId === c.conversationId ? 'bg-primary/10 border-r-2 border-primary' : ''
                }`}
                data-testid={`button-convo-${c.conversationId}`}
              >
                <div className="relative">
                  <Avatar className="h-12 w-12 border border-border">
                    <AvatarFallback>{initials(c.otherUser.displayName)}</AvatarFallback>
                  </Avatar>
                  <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${
                    onlineUsers.has(c.otherUser.id) || c.otherUser.status === 'online' ? 'bg-primary' : 'bg-muted-foreground'
                  }`} />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="font-medium text-sm text-foreground">{c.otherUser.displayName}</span>
                    {c.lastMessage && (
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(c.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground truncate block max-w-[140px]">
                      {c.lastMessage?.content || "No messages yet"}
                    </span>
                    {c.unreadCount > 0 && (
                      <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center ml-2 shrink-0">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </>
        )}
      </div>
    </aside>
  );
}
