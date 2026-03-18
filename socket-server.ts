import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import { db, pool } from './src/lib/db';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? process.env.FRONTEND_URL || 'https://yourdomain.com'
      : [
          'http://localhost:3000',
          'http://localhost:8081', // Expo
          'exp://localhost:8081',
          'skillswap://',
        ],
    methods: ['GET', 'POST'],
    credentials: true,
  },
  path: '/socket.io',
});

// Track online users: userId -> socketId
const onlineUsers = new Map<string, string>();

// Track typing users: conversationId -> Set of userIds
const typingUsers = new Map<string, Set<string>>();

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
        data: {
          isOnline: true,
          lastSeenAt: new Date(),
        },
      });

      // Notify all other users that this user is online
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
    console.log(`Socket ${socket.id} joined room: conversation:${conversationId}`);
  });

  // Leave a conversation room
  socket.on('leave_room', (conversationId: string) => {
    if (!conversationId) return;
    socket.leave(`conversation:${conversationId}`);
    console.log(`Socket ${socket.id} left room: conversation:${conversationId}`);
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
      // Save message to database
      const message = await db.message.create({
        data: {
          conversationId,
          senderId,
          content,
          messageType,
        },
      });

      // Get sender info manually
      const sender = await db.user.findUnique({
        where: { id: senderId },
      });
      
      // Add sender info to message
      const messageWithSender = {
        ...message,
        sender: sender ? { id: sender.id, name: sender.name, avatar: sender.avatar } : null,
      };

      // Update conversation last message timestamp
      await db.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: new Date() },
      });

      // Broadcast message to all users in the room
      io.to(`conversation:${conversationId}`).emit('new_message', messageWithSender);

      // Get conversation to find recipient
      const conversation = await db.conversation.findUnique({
        where: { id: conversationId },
      });

      if (conversation) {
        const recipientId = conversation.user1Id === senderId
          ? conversation.user2Id
          : conversation.user1Id;

        // If recipient is offline, they'll get a push notification (handled separately)
        // If recipient is online but not in room, emit directly to their socket
        const recipientSocketId = onlineUsers.get(recipientId);
        if (recipientSocketId) {
          const recipientSocket = io.sockets.sockets.get(recipientSocketId);
          if (recipientSocket && !recipientSocket.rooms.has(`conversation:${conversationId}`)) {
            recipientSocket.emit('new_message_notification', {
              conversationId,
              message: messageWithSender,
            });
          }
        }
      }

      console.log(`Message sent in conversation ${conversationId}`);
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Start typing
  socket.on('typing_start', (conversationId: string) => {
    const userId = socket.data.userId;
    if (!userId || !conversationId) return;

    if (!typingUsers.has(conversationId)) {
      typingUsers.set(conversationId, new Set());
    }
    typingUsers.get(conversationId)!.add(userId);

    socket.to(`conversation:${conversationId}`).emit('user_typing', {
      conversationId,
      userId,
    });
  });

  // Stop typing
  socket.on('typing_stop', (conversationId: string) => {
    const userId = socket.data.userId;
    if (!userId || !conversationId) return;

    typingUsers.get(conversationId)?.delete(userId);

    socket.to(`conversation:${conversationId}`).emit('user_stopped_typing', {
      conversationId,
      userId,
    });
  });

  // Mark messages as read
  socket.on('mark_read', async (conversationId: string) => {
    const userId = socket.data.userId;
    if (!userId || !conversationId) return;

    try {
      // Custom query for updateMany with 'not' condition
      await pool.execute(
        `UPDATE message SET is_read = 1, read_at = NOW() WHERE conversation_id = ? AND sender_id != ? AND is_read = 0`,
        [conversationId, userId]
      );

      io.to(`conversation:${conversationId}`).emit('messages_read', {
        conversationId,
        readBy: userId,
      });
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  });

  // Notify about new match
  socket.on('new_match', (data: { matchedUserId: string; matchedUser: any }) => {
    const recipientSocketId = onlineUsers.get(data.matchedUserId);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('new_match', data.matchedUser);
    }
  });

  // Disconnect
  socket.on('disconnect', async () => {
    const userId = socket.data.userId;
    console.log(`Client disconnected: ${socket.id}`);

    if (userId) {
      onlineUsers.delete(userId);

      // Clear typing status
      typingUsers.forEach((users, conversationId) => {
        if (users.has(userId)) {
          users.delete(userId);
          socket.to(`conversation:${conversationId}`).emit('user_stopped_typing', {
            conversationId,
            userId,
          });
        }
      });

      try {
        await db.user.update({
          where: { id: userId },
          data: {
            isOnline: false,
            lastSeenAt: new Date(),
          },
        });

        // Notify others that user is offline
        socket.broadcast.emit('user_offline', userId);
        console.log(`User ${userId} is now offline`);
      } catch (error) {
        console.error('Error updating offline status:', error);
      }
    }
  });
});

const PORT = process.env.SOCKET_PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Shutting down socket server...');
  io.close();
  process.exit(0);
});
