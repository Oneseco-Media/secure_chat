import {
  type User,
  type InsertUser,
  type Message,
  type Conversation,
  type ConversationParticipant,
  users,
  messages,
  conversations,
  conversationParticipants,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, inArray } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStatus(userId: string, status: string): Promise<void>;
  searchUsers(query: string, excludeId: string): Promise<User[]>;
  getConversationBetween(userId1: string, userId2: string): Promise<string | null>;
  createConversation(userId1: string, userId2: string): Promise<string>;
  getUserConversations(userId: string): Promise<Array<{
    conversationId: string;
    otherUser: User;
    lastMessage: Message | null;
    unreadCount: number;
  }>>;
  getMessages(conversationId: string, limit?: number): Promise<Message[]>;
  createMessage(conversationId: string, senderId: string, content: string, file?: { fileUrl: string; fileName: string; fileType: string; fileSize: number }): Promise<Message>;
  markMessagesRead(conversationId: string, userId: string): Promise<void>;
  isConversationParticipant(conversationId: string, userId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserStatus(userId: string, status: string): Promise<void> {
    await db.update(users).set({ status, lastSeen: new Date() }).where(eq(users.id, userId));
  }

  async searchUsers(query: string, excludeId: string): Promise<User[]> {
    const allUsers = await db.select().from(users);
    return allUsers.filter(u =>
      u.id !== excludeId &&
      (u.username.toLowerCase().includes(query.toLowerCase()) ||
       u.displayName.toLowerCase().includes(query.toLowerCase()))
    );
  }

  async getConversationBetween(userId1: string, userId2: string): Promise<string | null> {
    const user1Convos = await db.select().from(conversationParticipants).where(eq(conversationParticipants.userId, userId1));
    const user2Convos = await db.select().from(conversationParticipants).where(eq(conversationParticipants.userId, userId2));

    const user1ConvoIds = new Set(user1Convos.map(c => c.conversationId));
    const shared = user2Convos.find(c => user1ConvoIds.has(c.conversationId));
    return shared?.conversationId ?? null;
  }

  async createConversation(userId1: string, userId2: string): Promise<string> {
    const [convo] = await db.insert(conversations).values({}).returning();
    await db.insert(conversationParticipants).values([
      { conversationId: convo.id, userId: userId1 },
      { conversationId: convo.id, userId: userId2 },
    ]);
    return convo.id;
  }

  async getUserConversations(userId: string): Promise<Array<{
    conversationId: string;
    otherUser: User;
    lastMessage: Message | null;
    unreadCount: number;
  }>> {
    const participations = await db.select().from(conversationParticipants).where(eq(conversationParticipants.userId, userId));

    const results = [];
    for (const p of participations) {
      const otherParticipants = await db.select().from(conversationParticipants).where(
        and(
          eq(conversationParticipants.conversationId, p.conversationId),
        )
      );
      const otherP = otherParticipants.find(op => op.userId !== userId);
      if (!otherP) continue;

      const otherUser = await this.getUser(otherP.userId);
      if (!otherUser) continue;

      const convoMessages = await db.select().from(messages)
        .where(eq(messages.conversationId, p.conversationId))
        .orderBy(desc(messages.createdAt))
        .limit(1);

      const unreadMessages = await db.select().from(messages)
        .where(
          and(
            eq(messages.conversationId, p.conversationId),
            eq(messages.read, false),
            eq(messages.senderId, otherP.userId),
          )
        );

      results.push({
        conversationId: p.conversationId,
        otherUser,
        lastMessage: convoMessages[0] ?? null,
        unreadCount: unreadMessages.length,
      });
    }

    results.sort((a, b) => {
      const aTime = a.lastMessage?.createdAt?.getTime() ?? 0;
      const bTime = b.lastMessage?.createdAt?.getTime() ?? 0;
      return bTime - aTime;
    });

    return results;
  }

  async getMessages(conversationId: string, limit = 50): Promise<Message[]> {
    return db.select().from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt)
      .limit(limit);
  }

  async createMessage(conversationId: string, senderId: string, content: string, file?: { fileUrl: string; fileName: string; fileType: string; fileSize: number }): Promise<Message> {
    const [msg] = await db.insert(messages).values({
      conversationId,
      senderId,
      content,
      ...(file ? {
        fileUrl: file.fileUrl,
        fileName: file.fileName,
        fileType: file.fileType,
        fileSize: file.fileSize,
      } : {}),
    }).returning();
    return msg;
  }

  async markMessagesRead(conversationId: string, userId: string): Promise<void> {
    await db.update(messages).set({ read: true }).where(
      and(
        eq(messages.conversationId, conversationId),
        eq(messages.read, false),
      )
    );
  }

  async isConversationParticipant(conversationId: string, userId: string): Promise<boolean> {
    const rows = await db.select().from(conversationParticipants).where(
      and(
        eq(conversationParticipants.conversationId, conversationId),
        eq(conversationParticipants.userId, userId),
      )
    );
    return rows.length > 0;
  }
}

export const storage = new DatabaseStorage();
