import { useState, useRef, useEffect } from "react";
import { Send, Lock, Paperclip, MoreVertical, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { mockConversations, contacts, currentUser, Message } from "@/lib/mockData";
import { motion, AnimatePresence } from "framer-motion";

interface ChatAreaProps {
  contactId: string | null;
}

export default function ChatArea({ contactId }: ChatAreaProps) {
  const contact = contacts.find(c => c.id === contactId);
  const initialConversation = contactId ? mockConversations[contactId] : null;
  
  const [messages, setMessages] = useState<Message[]>(initialConversation?.messages || []);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Update messages when contact changes
  useEffect(() => {
    if (contactId && mockConversations[contactId]) {
      setMessages(mockConversations[contactId].messages);
    } else {
      setMessages([]);
    }
  }, [contactId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMessage: Message = {
      id: `m${Date.now()}`,
      senderId: currentUser.id,
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isEncrypted: true,
      read: false
    };

    setMessages([...messages, newMessage]);
    setInputText("");
  };

  if (!contact) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background text-muted-foreground">
        <Shield className="w-16 h-16 mb-4 opacity-20" />
        <h2 className="text-xl font-mono mb-2">Select a secure channel</h2>
        <p className="text-sm">End-to-end encryption enforced on all connections</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-screen bg-background relative overflow-hidden">
      {/* Background Matrix/Grid effect */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Header */}
      <header className="h-16 border-b border-border bg-card/80 backdrop-blur flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-4">
          <Avatar className="h-10 w-10">
            <AvatarImage src={contact.avatar} />
            <AvatarFallback>{contact.name.substring(0,2)}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold">{contact.name}</h2>
            <div className="flex items-center gap-2 text-xs font-mono text-primary">
              <Lock className="w-3 h-3" /> Encrypted Session
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end text-xs font-mono text-muted-foreground">
            <span>Fingerprint</span>
            <span>{contact.publicKey}</span>
          </div>
          <button className="text-muted-foreground hover:text-foreground">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 z-10">
        <div className="text-center my-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-mono border border-primary/20">
            <Lock className="w-3 h-3" /> Messages are end-to-end encrypted
          </span>
        </div>

        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isMe = msg.senderId === currentUser.id;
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
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
                <div className="flex items-center gap-2 mt-1 px-1">
                  <span className="text-[10px] text-muted-foreground font-mono">{msg.timestamp}</span>
                  {isMe && (
                    <Lock className={`w-3 h-3 ${msg.read ? 'text-primary' : 'text-muted-foreground'}`} />
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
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
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
