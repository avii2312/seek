import { User } from './user';

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'image' | 'meet_link';
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  sender?: {
    id: string;
    name: string | null;
    avatar: string | null;
  };
}

export interface Conversation {
  id: string;
  otherUser: {
    id: string;
    name: string | null;
    avatar: string | null;
    isOnline: boolean;
    lastSeenAt: string | null;
    city?: string | null;
  };
  lastMessage: Message | null;
  lastMessageAt: string | null;
  unreadCount: number;
  createdAt: string;
}

export interface ConversationDetail {
  id: string;
  otherUser: {
    id: string;
    name: string | null;
    avatar: string | null;
    isOnline: boolean;
    lastSeenAt: string | null;
    city: string | null;
  };
  createdAt: string;
}

// Socket.io event types
export interface SocketEvents {
  // Client -> Server
  go_online: (userId: string) => void;
  join_room: (conversationId: string) => void;
  leave_room: (conversationId: string) => void;
  send_message: (data: {
    conversationId: string;
    content: string;
    senderId: string;
    messageType?: string;
  }) => void;
  typing_start: (conversationId: string) => void;
  typing_stop: (conversationId: string) => void;
  mark_read: (conversationId: string) => void;

  // Server -> Client
  new_message: (message: Message) => void;
  new_message_notification: (data: {
    conversationId: string;
    message: Message;
  }) => void;
  user_typing: (data: { conversationId: string; userId: string }) => void;
  user_stopped_typing: (data: { conversationId: string; userId: string }) => void;
  messages_read: (data: { conversationId: string; readBy: string }) => void;
  user_online: (userId: string) => void;
  user_offline: (userId: string) => void;
  new_match: (user: User) => void;
  error: (data: { message: string }) => void;
}
