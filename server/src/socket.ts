import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { db } from './lib/db';

// Track online users: userId -> socketId
const onlineUsers = new Map<string, string>();

// Track typing: conversationId -> Set of userIds
const typingUsers = new Map<string, Set<string>>();

export function setupSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: [
        'http://localhost:3000',
        'http://localhost:8081',
        'exp://localhost:8081',
        'seekho://',
        process.env.FRONTEND_URL || '*',
      ],
      methods: ['GET', 'POST'],
      credentials: true,
    },
    path: '/socket.io',
  });

  io.on('connection', (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);

    // User goes online
    socket.on('go_online', async (userId: string) => {
      if (!userId) return;

      onlineUsers.set(userId, socket.id);
      socket.data.userId = userId;

      try {
        await db.user.update({
          where: { id: userId },
          data: { isOnline: true, lastSeenAt: new Date() },
        });
        socket.broadcast.emit('user_online', userId);
        console.log(`User ${userId} is now online`);
      } catch (error) {
        console.error('Error updating online status:', error);
      }
    });

    // Join a conversation room
    socket.on('join_room', (conversationId: string) => {
      if (!conversationId) return;
      socket.join(`conversation:${conversationId}`);
    });

    // Leave a conversation room
    socket.on('leave_room', (conversationId: string) => {
      if (!conversationId) return;
      socket.leave(`conversation:${conversationId}`);
    });

    // Send a message
    socket.on('send_message', async (data: {
      conversationId: string;
      content: string;
      senderId: string;
      messageType?: string;
    }) => {
      const { conversationId, content, senderId, messageType = 'text' } = data;

      if (!conversationId || !content || !senderId) {
        socket.emit('error', { message: 'Missing required fields' });
        return;
      }

      try {
        const message = await db.message.create({
          data: { conversationId, senderId, content, messageType },
          include: {
            sender: { select: { id: true, name: true, avatar: true } },
          },
        });

        await db.conversation.update({
          where: { id: conversationId },
          data: { lastMessageAt: new Date() },
        });

        io.to(`conversation:${conversationId}`).emit('new_message', message);

        // Notify recipient if online but not in room
        const conversation = await db.conversation.findUnique({ where: { id: conversationId } });
        if (conversation) {
          const recipientId = conversation.user1Id === senderId
            ? conversation.user2Id
            : conversation.user1Id;

          const recipientSocketId = onlineUsers.get(recipientId);
          if (recipientSocketId) {
            const recipientSocket = io.sockets.sockets.get(recipientSocketId);
            if (recipientSocket && !recipientSocket.rooms.has(`conversation:${conversationId}`)) {
              recipientSocket.emit('new_message_notification', { conversationId, message });
            }
          }
        }
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicators
    socket.on('typing_start', (conversationId: string) => {
      const userId = socket.data.userId;
      if (!userId || !conversationId) return;

      if (!typingUsers.has(conversationId)) {
        typingUsers.set(conversationId, new Set());
      }
      typingUsers.get(conversationId)!.add(userId);
      socket.to(`conversation:${conversationId}`).emit('user_typing', { conversationId, userId });
    });

    socket.on('typing_stop', (conversationId: string) => {
      const userId = socket.data.userId;
      if (!userId || !conversationId) return;

      typingUsers.get(conversationId)?.delete(userId);
      socket.to(`conversation:${conversationId}`).emit('user_stopped_typing', { conversationId, userId });
    });

    // Mark messages as read
    socket.on('mark_read', async (conversationId: string) => {
      const userId = socket.data.userId;
      if (!userId || !conversationId) return;

      try {
        await db.message.updateMany({
          where: {
            conversationId,
            senderId: { not: userId },
            isRead: false,
          },
          data: { isRead: true, readAt: new Date() },
        });

        io.to(`conversation:${conversationId}`).emit('messages_read', { conversationId, readBy: userId });
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // New match notification
    socket.on('new_match', (data: { matchedUserId: string; matchedUser: any }) => {
      const recipientSocketId = onlineUsers.get(data.matchedUserId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('new_match', data.matchedUser);
      }
    });

    // Disconnect
    socket.on('disconnect', async () => {
      const userId = socket.data.userId;

      if (userId) {
        onlineUsers.delete(userId);

        typingUsers.forEach((users, conversationId) => {
          if (users.has(userId)) {
            users.delete(userId);
            socket.to(`conversation:${conversationId}`).emit('user_stopped_typing', { conversationId, userId });
          }
        });

        try {
          await db.user.update({
            where: { id: userId },
            data: { isOnline: false, lastSeenAt: new Date() },
          });
          socket.broadcast.emit('user_offline', userId);
        } catch (error) {
          console.error('Error updating offline status:', error);
        }
      }
    });
  });

  return io;
}
