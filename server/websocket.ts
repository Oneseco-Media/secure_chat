import { WebSocketServer, WebSocket } from "ws";
import { type Server } from "http";
import { storage } from "./storage";
import { type Message } from "@shared/schema";

const clients = new Map<string, WebSocket>();

export function broadcastMessage(msg: Message) {
  const payload = JSON.stringify({ type: "message", message: msg });
  for (const [cId, cWs] of clients.entries()) {
    if (cWs.readyState === WebSocket.OPEN) {
      cWs.send(payload);
    }
  }
}

export function setupWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws, req) => {
    let userId: string | null = null;

    ws.on("message", async (raw) => {
      try {
        const data = JSON.parse(raw.toString());

        if (data.type === "auth") {
          userId = data.userId;
          clients.set(userId, ws);
          await storage.updateUserStatus(userId, "online");
          broadcastStatus(userId, "online");
          return;
        }

        if (data.type === "message" && userId) {
          const msg = await storage.createMessage(
            data.conversationId,
            userId,
            data.content
          );

          const payload = JSON.stringify({ type: "message", message: msg });
          ws.send(payload);

          for (const [cId, cWs] of clients.entries()) {
            if (cId !== userId && cWs.readyState === WebSocket.OPEN) {
              cWs.send(payload);
            }
          }
          return;
        }

        if (data.type === "typing" && userId) {
          const payload = JSON.stringify({
            type: "typing",
            userId,
            conversationId: data.conversationId,
          });
          for (const [cId, cWs] of clients.entries()) {
            if (cId !== userId && cWs.readyState === WebSocket.OPEN) {
              cWs.send(payload);
            }
          }
          return;
        }
      } catch (err) {
        console.error("WebSocket message error:", err);
      }
    });

    ws.on("close", async () => {
      if (userId) {
        clients.delete(userId);
        await storage.updateUserStatus(userId, "offline");
        broadcastStatus(userId, "offline");
      }
    });
  });
}

function broadcastStatus(userId: string, status: string) {
  const payload = JSON.stringify({ type: "status", userId, status });
  for (const [cId, cWs] of clients.entries()) {
    if (cId !== userId && cWs.readyState === WebSocket.OPEN) {
      cWs.send(payload);
    }
  }
}
