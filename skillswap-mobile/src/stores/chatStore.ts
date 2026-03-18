import { create } from 'zustand';
import { Message, Conversation } from '../types';
import { apiService } from '../services';

interface ChatState {
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  typingUsers: Record<string, string[]>;
  onlineUsers: Set<string>;
  isLoadingConversations: boolean;
  isLoadingMessages: Record<string, boolean>;

  // Actions
  setConversations: (conversations: Conversation[]) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  removeConversation: (id: string) => void;

  setMessages: (conversationId: string, messages: Message[]) => void;
  addMessage: (conversationId: string, message: Message) => void;
  prependMessages: (conversationId: string, messages: Message[]) => void;
  markMessagesRead: (conversationId: string) => void;

  setTypingUsers: (conversationId: string, userIds: string[]) => void;
  addTypingUser: (conversationId: string, userId: string) => void;
  removeTypingUser: (conversationId: string, userId: string) => void;

  setUserOnline: (userId: string) => void;
  setUserOffline: (userId: string) => void;

  // API calls
  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId: string, before?: string) => Promise<Message[]>;
  createConversation: (otherUserId: string) => Promise<Conversation>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  messages: {},
  typingUsers: {},
  onlineUsers: new Set(),
  isLoadingConversations: false,
  isLoadingMessages: {},

  setConversations: (conversations) => {
    set({ conversations });
  },

  addConversation: (conversation) => {
    set((state) => ({
      conversations: [conversation, ...state.conversations],
    }));
  },

  updateConversation: (id, updates) => {
    set((state) => ({
      conversations: state.conversations.map((conv) =>
        conv.id === id ? { ...conv, ...updates } : conv
      ),
    }));
  },

  removeConversation: (id) => {
    set((state) => ({
      conversations: state.conversations.filter((conv) => conv.id !== id),
      messages: { ...state.messages, [id]: undefined } as any,
    }));
  },

  setMessages: (conversationId, messages) => {
    set((state) => ({
      messages: { ...state.messages, [conversationId]: messages },
    }));
  },

  addMessage: (conversationId, message) => {
    set((state) => {
      const existingMessages = state.messages[conversationId] || [];
      // Avoid duplicates
      if (existingMessages.some((m) => m.id === message.id)) {
        return state;
      }

      return {
        messages: {
          ...state.messages,
          [conversationId]: [...existingMessages, message],
        },
        // Update conversation's last message
        conversations: state.conversations.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                lastMessage: message,
                lastMessageAt: message.createdAt,
              }
            : conv
        ),
      };
    });
  },

  prependMessages: (conversationId, messages) => {
    set((state) => {
      const existingMessages = state.messages[conversationId] || [];
      const existingIds = new Set(existingMessages.map((m) => m.id));
      const newMessages = messages.filter((m) => !existingIds.has(m.id));

      return {
        messages: {
          ...state.messages,
          [conversationId]: [...newMessages, ...existingMessages],
        },
      };
    });
  },

  markMessagesRead: (conversationId) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).map((msg) => ({
          ...msg,
          isRead: true,
          readAt: msg.readAt || new Date().toISOString(),
        })),
      },
      conversations: state.conversations.map((conv) =>
        conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
      ),
    }));
  },

  setTypingUsers: (conversationId, userIds) => {
    set((state) => ({
      typingUsers: { ...state.typingUsers, [conversationId]: userIds },
    }));
  },

  addTypingUser: (conversationId, userId) => {
    set((state) => {
      const current = state.typingUsers[conversationId] || [];
      if (current.includes(userId)) return state;
      return {
        typingUsers: {
          ...state.typingUsers,
          [conversationId]: [...current, userId],
        },
      };
    });
  },

  removeTypingUser: (conversationId, userId) => {
    set((state) => ({
      typingUsers: {
        ...state.typingUsers,
        [conversationId]: (state.typingUsers[conversationId] || []).filter(
          (id) => id !== userId
        ),
      },
    }));
  },

  setUserOnline: (userId) => {
    set((state) => {
      const newOnlineUsers = new Set(state.onlineUsers);
      newOnlineUsers.add(userId);
      return {
        onlineUsers: newOnlineUsers,
        conversations: state.conversations.map((conv) =>
          conv.otherUser.id === userId
            ? { ...conv, otherUser: { ...conv.otherUser, isOnline: true } }
            : conv
        ),
      };
    });
  },

  setUserOffline: (userId) => {
    set((state) => {
      const newOnlineUsers = new Set(state.onlineUsers);
      newOnlineUsers.delete(userId);
      return {
        onlineUsers: newOnlineUsers,
        conversations: state.conversations.map((conv) =>
          conv.otherUser.id === userId
            ? {
                ...conv,
                otherUser: {
                  ...conv.otherUser,
                  isOnline: false,
                  lastSeenAt: new Date().toISOString(),
                },
              }
            : conv
        ),
      };
    });
  },

  fetchConversations: async () => {
    set({ isLoadingConversations: true });
    try {
      const result = await apiService.getConversations();
      set({
        conversations: result.conversations,
        isLoadingConversations: false,
      });
    } catch (error) {
      console.error('Fetch conversations error:', error);
      set({ isLoadingConversations: false });
      throw error;
    }
  },

  fetchMessages: async (conversationId, before) => {
    set((state) => ({
      isLoadingMessages: { ...state.isLoadingMessages, [conversationId]: true },
    }));

    try {
      const result = await apiService.getMessages(conversationId, { before });
      const { messages } = result;

      if (before) {
        // Prepend older messages
        get().prependMessages(conversationId, messages);
      } else {
        // Set initial messages
        get().setMessages(conversationId, messages);
      }

      set((state) => ({
        isLoadingMessages: { ...state.isLoadingMessages, [conversationId]: false },
      }));

      return messages;
    } catch (error) {
      console.error('Fetch messages error:', error);
      set((state) => ({
        isLoadingMessages: { ...state.isLoadingMessages, [conversationId]: false },
      }));
      throw error;
    }
  },

  createConversation: async (otherUserId) => {
    const result = await apiService.createConversation(otherUserId);
    const { conversation } = result;

    // Check if conversation already exists
    const existing = get().conversations.find((c) => c.id === conversation.id);
    if (!existing) {
      get().addConversation(conversation);
    }

    return conversation;
  },
}));
