import { io, Socket } from 'socket.io-client';
import { API_CONFIG } from '../constants';
import { authService } from './auth';
import { Message, User } from '../types';

type EventCallback<T = any> = (data: T) => void;

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<EventCallback>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private userId: string | null = null;

  async connect(): Promise<void> {
    if (this.socket?.connected) {
      return;
    }

    try {
      const token = await authService.getValidAccessToken();

      this.socket = io(API_CONFIG.SOCKET_URL, {
        path: '/socket.io',
        auth: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 10000,
        forceNew: true,
      });

      this.setupEventHandlers();
    } catch (error) {
      console.warn('Socket connection skipped:', error);
    }
  }

  private setupEventHandlers(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected');
      this.reconnectAttempts = 0;

      // Re-join rooms and go online if we have userId
      if (this.userId) {
        this.goOnline(this.userId);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
      this.reconnectAttempts++;
    });

    // Forward all events to registered listeners
    this.socket.onAny((event, ...args) => {
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        callbacks.forEach((callback) => callback(args[0]));
      }
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
    this.userId = null;
  }

  // User presence
  goOnline(userId: string): void {
    this.userId = userId;
    this.socket?.emit('go_online', userId);
  }

  // Room management
  joinConversation(conversationId: string): void {
    this.socket?.emit('join_room', conversationId);
  }

  leaveConversation(conversationId: string): void {
    this.socket?.emit('leave_room', conversationId);
  }

  // Messaging
  sendMessage(
    conversationId: string,
    content: string,
    senderId: string,
    messageType: string = 'text'
  ): void {
    this.socket?.emit('send_message', {
      conversationId,
      content,
      senderId,
      messageType,
    });
  }

  // Typing indicators
  startTyping(conversationId: string): void {
    this.socket?.emit('typing_start', conversationId);
  }

  stopTyping(conversationId: string): void {
    this.socket?.emit('typing_stop', conversationId);
  }

  // Read receipts
  markAsRead(conversationId: string): void {
    this.socket?.emit('mark_read', conversationId);
  }

  // Event subscription
  on<T = any>(event: string, callback: EventCallback<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback as EventCallback);

    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(callback as EventCallback);
    };
  }

  off(event: string, callback?: EventCallback): void {
    if (callback) {
      this.listeners.get(event)?.delete(callback);
    } else {
      this.listeners.delete(event);
    }
  }

  // Specific event listeners
  onNewMessage(callback: EventCallback<Message>): () => void {
    return this.on('new_message', callback);
  }

  onNewMessageNotification(
    callback: EventCallback<{ conversationId: string; message: Message }>
  ): () => void {
    return this.on('new_message_notification', callback);
  }

  onUserTyping(
    callback: EventCallback<{ conversationId: string; userId: string }>
  ): () => void {
    return this.on('user_typing', callback);
  }

  onUserStoppedTyping(
    callback: EventCallback<{ conversationId: string; userId: string }>
  ): () => void {
    return this.on('user_stopped_typing', callback);
  }

  onMessagesRead(
    callback: EventCallback<{ conversationId: string; readBy: string }>
  ): () => void {
    return this.on('messages_read', callback);
  }

  onUserOnline(callback: EventCallback<string>): () => void {
    return this.on('user_online', callback);
  }

  onUserOffline(callback: EventCallback<string>): () => void {
    return this.on('user_offline', callback);
  }

  onNewMatch(callback: EventCallback<User>): () => void {
    return this.on('new_match', callback);
  }

  // Status
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}

export const socketService = new SocketService();
