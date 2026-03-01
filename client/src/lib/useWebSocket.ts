import { useEffect, useRef, useCallback, useState } from "react";

type WSMessage = {
  type: string;
  [key: string]: any;
};

export function useWebSocket(userId: string | null) {
  const wsRef = useRef<WebSocket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const listenersRef = useRef<((msg: WSMessage) => void)[]>([]);

  useEffect(() => {
    if (!userId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "auth", userId }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "status") {
          setOnlineUsers(prev => {
            const next = new Set(prev);
            if (data.status === "online") next.add(data.userId);
            else next.delete(data.userId);
            return next;
          });
        }
        listenersRef.current.forEach(fn => fn(data));
      } catch {}
    };

    ws.onclose = () => {
      wsRef.current = null;
    };

    return () => {
      ws.close();
    };
  }, [userId]);

  const sendMessage = useCallback((conversationId: string, content: string) => {
    wsRef.current?.send(JSON.stringify({
      type: "message",
      conversationId,
      content,
    }));
  }, []);

  const sendTyping = useCallback((conversationId: string) => {
    wsRef.current?.send(JSON.stringify({
      type: "typing",
      conversationId,
    }));
  }, []);

  const addListener = useCallback((fn: (msg: WSMessage) => void) => {
    listenersRef.current.push(fn);
    return () => {
      listenersRef.current = listenersRef.current.filter(l => l !== fn);
    };
  }, []);

  return { sendMessage, sendTyping, addListener, onlineUsers };
}
