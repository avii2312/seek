import { Router, Request, Response } from 'express';
import { db } from '../lib/db';
import { requireAuth, optionalAuth } from '../middleware/auth';

const router = Router();

function calculateMatchScore(
  userTeachSkills: string[],
  userLearnSkills: string[],
  matchTeachSkills: string[],
  matchLearnSkills: string[]
): number {
  let score = 60;
  for (const skill of userLearnSkills) {
    if (matchTeachSkills.includes(skill)) score += 10;
  }
  for (const skill of userTeachSkills) {
    if (matchLearnSkills.includes(skill)) score += 10;
  }
  score += Math.random() * 5;
  return Math.min(Math.round(score), 98);
}

// GET /api/matches
router.get('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    let userId = req.query.userId as string | undefined;
    if (!userId) userId = req.userId;

    const type = req.query.type as string;

    if (type === 'matches' && userId) {
      const currentUser = await db.user.findUnique({
        where: { id: userId },
        include: {
          teachSkills: { include: { skill: true } },
          learnSkills: { include: { skill: true } },
        },
      });

      const userTeachSkills = currentUser?.teachSkills.map((ts) => ts.skill.name) || [];
      const userLearnSkills = currentUser?.learnSkills.map((ls) => ls.skill.name) || [];

      const matches = await db.match.findMany({
        where: {
          OR: [{ likerId: userId }, { likeeId: userId }],
          isMutual: true,
        },
        include: {
          liker: {
            include: {
              teachSkills: { include: { skill: true } },
              learnSkills: { include: { skill: true } },
            },
          },
          likee: {
            include: {
              teachSkills: { include: { skill: true } },
              learnSkills: { include: { skill: true } },
            },
          },
        },
      });

      const formattedMatches = matches.map((match) => {
        const otherUser = match.likerId === userId ? match.likee : match.liker;
        const matchTeachSkills = otherUser.teachSkills.map((ts) => ts.skill.name);
        const matchLearnSkills = otherUser.learnSkills.map((ls) => ls.skill.name);
        const matchScore = calculateMatchScore(userTeachSkills, userLearnSkills, matchTeachSkills, matchLearnSkills);
        const { password, ...userWithoutPassword } = otherUser as any;

        return { user: userWithoutPassword, matchId: match.id, matchScore };
      });

      res.json({ matches: formattedMatches });
      return;
    }

    if (userId) {
      const likedUserIds = await db.match
        .findMany({ where: { likerId: userId }, select: { likeeId: true } })
        .then((matches) => matches.map((m) => m.likeeId));

      const discoverUsers = await db.user.findMany({
        where: { id: { not: userId, notIn: likedUserIds } },
        include: {
          teachSkills: { include: { skill: true } },
          learnSkills: { include: { skill: true } },
        },
        take: 10,
      });

      const sanitized = discoverUsers.map(({ password, ...u }: any) => u);
      res.json(sanitized);
      return;
    }

    res.json([]);
  } catch (error) {
    console.error('Error fetching matches:', error);
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

// POST /api/matches — like a user
router.post('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    let { likerId, likeeId } = req.body;
    if (!likerId) likerId = req.userId;

    if (!likerId || !likeeId) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    // Check if reverse like exists
    const existingReverseLike = await db.match.findUnique({
      where: { likerId_likeeId: { likerId: likeeId, likeeId: likerId } },
    });

    if (existingReverseLike) {
      const match = await db.match.update({
        where: { id: existingReverseLike.id },
        data: { isMutual: true },
      });

      await db.match.upsert({
        where: { likerId_likeeId: { likerId, likeeId } },
        update: { isMutual: true },
        create: { likerId, likeeId, isMutual: true },
      });

      // Create conversation for mutual match
      const [user1Id, user2Id] = [likerId, likeeId].sort();
      await db.conversation.upsert({
        where: { user1Id_user2Id: { user1Id, user2Id } },
        update: {},
        create: { user1Id, user2Id },
      });

      res.json({ match: { id: match.id, isMutual: true } });
      return;
    }

    const match = await db.match.create({
      data: { likerId, likeeId },
    });

    res.status(201).json({ match: { id: match.id, isMutual: false } });
  } catch (error) {
    console.error('Error creating match:', error);
    res.status(500).json({ error: 'Failed to create match' });
  }
});

export default router;
