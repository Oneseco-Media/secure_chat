import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { setupWebSocket } from "./websocket";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";
import { z } from "zod";

const uploadDir = path.resolve("uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const recentUploads = new Map<string, { fileUrl: string; fileName: string; fileType: string; fileSize: number; userId: string; timestamp: number }>();

setInterval(() => {
  const now = Date.now();
  for (const [key, val] of recentUploads.entries()) {
    if (now - val.timestamp > 5 * 60 * 1000) recentUploads.delete(key);
  }
}, 60_000);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "image/jpeg", "image/png", "image/gif", "image/webp",
      "application/pdf",
      "text/plain", "text/csv",
      "application/zip", "application/x-zip-compressed",
      "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("File type not supported"));
    }
  },
});

const fileMessageSchema = z.object({
  conversationId: z.string().min(1),
  content: z.string().default(""),
  fileUrl: z.string().min(1),
  fileName: z.string().min(1),
  fileType: z.string().min(1),
  fileSize: z.number().int().positive(),
});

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

  app.use("/uploads", requireAuth, (req, res, next) => {
    const filePath = path.join(uploadDir, path.basename(req.path));
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found" });
    }
    res.sendFile(filePath);
  });

  app.post("/api/upload", requireAuth, upload.single("file"), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    const fileData = {
      fileUrl,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      userId: (req.user as any).id,
      timestamp: Date.now(),
    };
    recentUploads.set(fileUrl, fileData);
    res.json({
      fileUrl: fileData.fileUrl,
      fileName: fileData.fileName,
      fileType: fileData.fileType,
      fileSize: fileData.fileSize,
    });
  });

  app.post("/api/messages/file", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const parsed = fileMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request body", errors: parsed.error.flatten() });
      }
      const { conversationId, content, fileUrl, fileName, fileType, fileSize } = parsed.data;

      const isMember = await storage.isConversationParticipant(conversationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Not a participant in this conversation" });
      }

      const uploadRecord = recentUploads.get(fileUrl);
      if (!uploadRecord || uploadRecord.userId !== userId) {
        return res.status(400).json({ message: "Invalid file reference. Please upload the file first." });
      }
      recentUploads.delete(fileUrl);

      const msg = await storage.createMessage(
        conversationId,
        userId,
        content || "",
        {
          fileUrl: uploadRecord.fileUrl,
          fileName: uploadRecord.fileName,
          fileType: uploadRecord.fileType,
          fileSize: uploadRecord.fileSize,
        }
      );

      const { broadcastMessage } = await import("./websocket");
      broadcastMessage(msg);

      res.json(msg);
    } catch (err) {
      console.error("File message error:", err);
      res.status(500).json({ message: "Failed to send file message" });
    }
  });

  app.get("/api/conversations", requireAuth, async (req, res) => {
    const userId = (req.user as any).id;
    const convos = await storage.getUserConversations(userId);
    res.json(convos);
  });

  app.get("/api/conversations/:id/messages", requireAuth, async (req, res) => {
    const userId = (req.user as any).id;
    const isMember = await storage.isConversationParticipant(req.params.id, userId);
    if (!isMember) {
      return res.status(403).json({ message: "Not a participant in this conversation" });
    }
    const msgs = await storage.getMessages(req.params.id);
    res.json(msgs);
  });

  app.post("/api/conversations/:id/read", requireAuth, async (req, res) => {
    const userId = (req.user as any).id;
    const isMember = await storage.isConversationParticipant(req.params.id, userId);
    if (!isMember) {
      return res.status(403).json({ message: "Not a participant in this conversation" });
    }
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
