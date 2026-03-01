import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { setupWebSocket } from "./websocket";

function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);
  setupWebSocket(httpServer);

  app.get("/api/conversations", requireAuth, async (req, res) => {
    const userId = (req.user as any).id;
    const convos = await storage.getUserConversations(userId);
    res.json(convos);
  });

  app.get("/api/conversations/:id/messages", requireAuth, async (req, res) => {
    const msgs = await storage.getMessages(req.params.id);
    res.json(msgs);
  });

  app.post("/api/conversations/:id/read", requireAuth, async (req, res) => {
    const userId = (req.user as any).id;
    await storage.markMessagesRead(req.params.id, userId);
    res.json({ ok: true });
  });

  app.get("/api/users/search", requireAuth, async (req, res) => {
    const query = (req.query.q as string) || "";
    const userId = (req.user as any).id;
    const results = await storage.searchUsers(query, userId);
    const safe = results.map(({ password, ...u }) => u);
    res.json(safe);
  });

  app.post("/api/conversations/start", requireAuth, async (req, res) => {
    const userId = (req.user as any).id;
    const { targetUserId } = req.body;
    if (!targetUserId) return res.status(400).json({ message: "targetUserId required" });

    let convoId = await storage.getConversationBetween(userId, targetUserId);
    if (!convoId) {
      convoId = await storage.createConversation(userId, targetUserId);
    }
    res.json({ conversationId: convoId });
  });

  return httpServer;
}
