export interface User {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: string;
  publicKey: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  isEncrypted: boolean;
  read: boolean;
}

export interface Conversation {
  id: string;
  participants: User[];
  messages: Message[];
  unreadCount: number;
}

export const currentUser: User = {
  id: 'me',
  name: 'Alex Developer',
  avatar: 'https://i.pravatar.cc/150?u=me',
  status: 'online',
  publicKey: '0x8F9a...2b4C'
};

export const contacts: User[] = [
  {
    id: 'u1',
    name: 'Sarah Connor',
    avatar: 'https://i.pravatar.cc/150?u=sarah',
    status: 'online',
    publicKey: '0x1A2b...9c8D'
  },
  {
    id: 'u2',
    name: 'John Smith',
    avatar: 'https://i.pravatar.cc/150?u=john',
    status: 'offline',
    lastSeen: '2 hours ago',
    publicKey: '0x4D5e...7f8A'
  },
  {
    id: 'u3',
    name: 'Elena Rostova',
    avatar: 'https://i.pravatar.cc/150?u=elena',
    status: 'away',
    publicKey: '0x3B2c...1d9E'
  }
];

export const mockConversations: Record<string, Conversation> = {
  'u1': {
    id: 'c1',
    participants: [currentUser, contacts[0]],
    unreadCount: 0,
    messages: [
      { id: 'm1', senderId: 'u1', text: 'Hey Alex, is the new encryption protocol deployed?', timestamp: '10:00 AM', isEncrypted: true, read: true },
      { id: 'm2', senderId: 'me', text: 'Yes, just pushed to staging. We are fully E2E now.', timestamp: '10:02 AM', isEncrypted: true, read: true },
      { id: 'm3', senderId: 'u1', text: 'Perfect. Let me review the keys.', timestamp: '10:05 AM', isEncrypted: true, read: true },
    ]
  },
  'u2': {
    id: 'c2',
    participants: [currentUser, contacts[1]],
    unreadCount: 2,
    messages: [
      { id: 'm4', senderId: 'u2', text: 'Can you send over the server logs?', timestamp: 'Yesterday', isEncrypted: true, read: true },
      { id: 'm5', senderId: 'u2', text: 'Nevermind, found them.', timestamp: 'Yesterday', isEncrypted: true, read: false },
      { id: 'm6', senderId: 'u2', text: 'We might have a breach attempt on port 443.', timestamp: 'Yesterday', isEncrypted: true, read: false },
    ]
  },
  'u3': {
    id: 'c3',
    participants: [currentUser, contacts[2]],
    unreadCount: 0,
    messages: [
      { id: 'm7', senderId: 'me', text: 'Meeting at 3 PM?', timestamp: 'Monday', isEncrypted: true, read: true },
      { id: 'm8', senderId: 'u3', text: 'Confirmed.', timestamp: 'Monday', isEncrypted: true, read: true },
    ]
  }
};
