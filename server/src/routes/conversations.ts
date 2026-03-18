import { Router, Request, Response } from 'express';
import { db } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET /api/conversations — list all conversations for current user
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;

    const conversations = await db.conversation.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      include: {
        user1: {
          select: { id: true, name: true, avatar: true, isOnline: true, lastSeenAt: true },
        },
        user2: {
          select: { id: true, name: true, avatar: true, isOnline: true, lastSeenAt: true },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { lastMessageAt: 'desc' },
    });

    const formattedConversations = await Promise.all(
      conversations.map(async (conv) => {
        const otherUser = conv.user1Id === userId ? conv.user2 : conv.user1;
        const unreadCount = await db.message.count({
          where: {
            conversationId: conv.id,
            senderId: { not: userId },
            isRead: false,
          },
        });

        return {
          id: conv.id,
          otherUser,
          lastMessage: conv.messages[0] || null,
          lastMessageAt: conv.lastMessageAt,
          unreadCount,
          createdAt: conv.createdAt,
        };
      })
    );

    res.json({ conversations: formattedConversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/conversations — create a conversation (requires mutual match)
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { otherUserId } = req.body;

    if (!otherUserId) {
      res.status(400).json({ error: 'Other user ID is required' });
      return;
    }

    const otherUser = await db.user.findUnique({ where: { id: otherUserId } });
    if (!otherUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const mutualMatch = await db.match.findFirst({
      where: {
        OR: [
          { likerId: userId, likeeId: otherUserId, isMutual: true },
          { likerId: otherUserId, likeeId: userId, isMutual: true },
        ],
      },
    });

    if (!mutualMatch) {
      res.status(403).json({ error: 'You can only chat with mutual matches' });
      return;
    }

    const [user1Id, user2Id] = [userId, otherUserId].sort();
    const userSelect = { id: true, name: true, avatar: true, isOnline: true, lastSeenAt: true } as const;

    let conversation = await db.conversation.findUnique({
      where: { user1Id_user2Id: { user1Id, user2Id } },
      include: { user1: { select: userSelect }, user2: { select: userSelect } },
    });

    if (!conversation) {
      conversation = await db.conversation.create({
        data: { user1Id, user2Id },
        include: { user1: { select: userSelect }, user2: { select: userSelect } },
      });
    }

    const otherUserData = conversation.user1Id === userId ? conversation.user2 : conversation.user1;

    res.status(201).json({
      conversation: {
        id: conversation.id,
        otherUser: otherUserData,
        lastMessage: null,
        lastMessageAt: conversation.lastMessageAt,
        unreadCount: 0,
        createdAt: conversation.createdAt,
      },
    });
  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/conversations/:id — get conversation details
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const id = req.params.id as string;

    const conversation = await db.conversation.findUnique({
      where: { id },
      include: {
        user1: { select: { id: true, name: true, avatar: true, isOnline: true, lastSeenAt: true, city: true } },
        user2: { select: { id: true, name: true, avatar: true, isOnline: true, lastSeenAt: true, city: true } },
      },
    });

    if (!conversation) {
      res.status(404).json({ error: 'Conversation not found' });
      return;
    }

    if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const otherUser = conversation.user1Id === userId ? conversation.user2 : conversation.user1;
    res.json({ conversation: { id: conversation.id, otherUser, createdAt: conversation.createdAt } });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/conversations/:id
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const id = req.params.id as string;

    const conversation = await db.conversation.findUnique({ where: { id } });
    if (!conversation) {
      res.status(404).json({ error: 'Conversation not found' });
      return;
    }

    if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    await db.conversation.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    console.error('Delete conversation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/conversations/:id/messages
router.get('/:id/messages', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const conversationId = req.params.id as string;
    const page = parseInt(req.query.page as string || '1');
    const limit = parseInt(req.query.limit as string || '50');
    const before = req.query.before as string | undefined;

    const conversation = await db.conversation.findUnique({ where: { id: conversationId } });
    if (!conversation) {
      res.status(404).json({ error: 'Conversation not found' });
      return;
    }

    if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const whereCondition: any = { conversationId };
    if (before) {
      whereCondition.createdAt = { lt: new Date(before) };
    }

    const messages = await db.message.findMany({
      where: whereCondition,
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: before ? 0 : (page - 1) * limit,
    });

    await db.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        isRead: false,
      },
      data: { isRead: true, readAt: new Date() },
    });

    const total = await db.message.count({ where: { conversationId } });
    const chronologicalMessages = messages.reverse();

    res.json({
      messages: chronologicalMessages,
      pagination: { page, limit, total, hasMore: messages.length === limit },
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/conversations/:id/messages — send a message
router.post('/:id/messages', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const conversationId = req.params.id as string;
    const { content, messageType = 'text' } = req.body;

    if (!content || content.trim().length === 0) {
      res.status(400).json({ error: 'Message content is required' });
      return;
    }

    const validTypes = ['text', 'image', 'meet_link'];
    if (!validTypes.includes(messageType)) {
      res.status(400).json({ error: 'Invalid message type' });
      return;
    }

    const conversation = await db.conversation.findUnique({ where: { id: conversationId } });
    if (!conversation) {
      res.status(404).json({ error: 'Conversation not found' });
      return;
    }

    if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const message = await db.message.create({
      data: {
        conversationId,
        senderId: userId,
        content: content.trim(),
        messageType,
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
      },
    });

    await db.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    res.status(201).json({ message });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
