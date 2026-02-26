import { useState } from "react";
import { Search, Settings, ShieldAlert, Key } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { contacts, currentUser, User } from "@/lib/mockData";

interface SidebarProps {
  activeContactId: string | null;
  onSelectContact: (id: string) => void;
}

export default function Sidebar({ activeContactId, onSelectContact }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside className="w-80 h-screen border-r border-border bg-card flex flex-col flex-shrink-0">
      {/* Header / Current User */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border-2 border-primary/20">
            <AvatarImage src={currentUser.avatar} />
            <AvatarFallback className="bg-background text-primary">ME</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">{currentUser.name}</span>
            <span className="text-[10px] text-primary font-mono flex items-center gap-1">
              <Key className="w-3 h-3" /> E2E Active
            </span>
          </div>
        </div>
        <button className="text-muted-foreground hover:text-primary transition-colors">
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input 
            placeholder="Search connections..." 
            className="pl-9 bg-background border-border/50 font-mono text-xs focus-visible:ring-primary h-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Contacts List */}
      <div className="flex-1 overflow-y-auto py-2">
        <div className="px-4 pb-2 text-[10px] font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-2">
          <ShieldAlert className="w-3 h-3" /> Secure Channels
        </div>
        
        {filteredContacts.map(contact => (
          <button
            key={contact.id}
            onClick={() => onSelectContact(contact.id)}
            className={`w-full p-3 px-4 flex items-center gap-3 transition-colors hover:bg-background/50 ${
              activeContactId === contact.id ? 'bg-primary/10 border-r-2 border-primary' : ''
            }`}
          >
            <div className="relative">
              <Avatar className="h-12 w-12 border border-border">
                <AvatarImage src={contact.avatar} />
                <AvatarFallback>{contact.name.substring(0,2)}</AvatarFallback>
              </Avatar>
              <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${
                contact.status === 'online' ? 'bg-primary' : 
                contact.status === 'away' ? 'bg-yellow-500' : 'bg-muted-foreground'
              }`} />
            </div>
            
            <div className="flex-1 text-left">
              <div className="flex justify-between items-baseline mb-1">
                <span className="font-medium text-sm text-foreground">{contact.name}</span>
                {contact.status === 'offline' && contact.lastSeen && (
                  <span className="text-[10px] text-muted-foreground">{contact.lastSeen}</span>
                )}
              </div>
              <div className="text-xs font-mono text-muted-foreground truncate w-40">
                Key: {contact.publicKey}
              </div>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
