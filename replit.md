# CipherChat - Secure Real-Time Chat Application

## Overview
End-to-end encrypted real-time chat application with a "Midnight Terminal" aesthetic. Users can register, log in, search for other users, and send messages in private one-on-one conversations with WebSocket-powered real-time delivery.

## Architecture
- **Frontend**: React + Vite + Tailwind v4 + shadcn/ui components
- **Backend**: Express.js with Passport.js authentication
- **Database**: PostgreSQL via Drizzle ORM
- **Real-time**: WebSocket (ws library) for live messaging and presence
- **Routing**: wouter (client), Express (server)
- **State**: TanStack React Query for server state

## Key Files
- `shared/schema.ts` - Data models (users, conversations, participants, messages)
- `server/auth.ts` - Passport local strategy, session management, password hashing
- `server/routes.ts` - REST API routes
- `server/websocket.ts` - WebSocket handler for real-time messages and presence
- `server/storage.ts` - Database storage interface (Drizzle)
- `server/db.ts` - Database connection pool
- `client/src/lib/useAuth.ts` - Auth hook
- `client/src/lib/useWebSocket.ts` - WebSocket hook
- `client/src/pages/Auth.tsx` - Login/register page
- `client/src/pages/Home.tsx` - Main chat page
- `client/src/components/layout/Sidebar.tsx` - Conversation list + user search
- `client/src/components/chat/ChatArea.tsx` - Message display + input

## API Endpoints
- `POST /api/register` - Create account
- `POST /api/login` - Authenticate
- `POST /api/logout` - End session
- `GET /api/user` - Current user
- `GET /api/conversations` - User's conversations with last message
- `GET /api/conversations/:id/messages` - Messages in a conversation (membership-checked)
- `POST /api/conversations/:id/read` - Mark messages as read (membership-checked)
- `GET /api/users/search?q=` - Search for users
- `POST /api/conversations/start` - Start or get conversation with user
- `POST /api/upload` - Upload file (multer, 10MB limit, auth-gated)
- `POST /api/messages/file` - Send file message (validates upload + conversation membership)
- `GET /uploads/:file` - Serve uploaded files (auth-gated)

## File Sharing
- Backend: multer stores to `/uploads/` directory, UUID filenames, 10MB max
- Allowed types: images (jpeg/png/gif/webp), PDF, txt, csv, zip, doc/docx
- Server tracks uploads in memory to validate file references before creating messages
- Messages table has optional fileUrl, fileName, fileType, fileSize columns
- Frontend: paperclip button for file picker, inline image preview with lightbox, file download links
- `broadcastMessage()` exported from websocket.ts for HTTP file message route to broadcast in real-time

## WebSocket Protocol (path: /ws)
- `{ type: "auth", userId }` - Authenticate connection
- `{ type: "message", conversationId, content }` - Send message
- `{ type: "typing", conversationId }` - Typing indicator
- Server broadcasts: message, status, typing events

## Design
- Midnight Terminal aesthetic with cyan/teal primary (hsl 185 80% 55%)
- Oxanium (display/UI) + Fira Code (mono) typography
- Noise texture overlays, hex dot patterns, scanline effects
- Glow borders and gradient avatar backgrounds
- Message date separators, smart auto-scroll
- Fully responsive: mobile sidebar with overlay, hamburger menu
- Staggered Framer Motion animations on page load and message delivery
