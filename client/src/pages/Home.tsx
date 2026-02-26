import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import ChatArea from "@/components/chat/ChatArea";

export default function Home() {
  const [activeContactId, setActiveContactId] = useState<string | null>(null);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden text-foreground">
      <Sidebar 
        activeContactId={activeContactId} 
        onSelectContact={setActiveContactId} 
      />
      <ChatArea contactId={activeContactId} />
    </div>
  );
}
