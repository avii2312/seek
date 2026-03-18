import { Router, Request, Response } from 'express';
import { db } from '../lib/db';
import { requireAuth, optionalAuth } from '../middleware/auth';

const router = Router();

// GET /api/rewards
router.get('/', async (_req: Request, res: Response) => {
  try {
    const rewards = await db.reward.findMany({
      where: { available: true },
      orderBy: { cost: 'asc' },
    });
    res.json(rewards);
  } catch (error) {
    console.error('Error fetching rewards:', error);
    res.status(500).json({ error: 'Failed to fetch rewards' });
  }
});

// POST /api/rewards — claim a reward
router.post('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    let { userId, rewardId } = req.body;
    if (!userId) userId = req.userId;

    const reward = await db.reward.findUnique({ where: { id: rewardId } });
    if (!reward) {
      res.status(404).json({ error: 'Reward not found' });
      return;
    }

    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (user.karmaPoints < reward.cost) {
      res.status(400).json({ error: 'Not enough karma points' });
      return;
    }

    await db.$transaction([
      db.rewardClaim.create({ data: { userId, rewardId } }),
      db.user.update({
        where: { id: userId },
        data: { karmaPoints: user.karmaPoints - reward.cost },
      }),
    ]);

    res.json({ success: true, reward });
  } catch (error) {
    console.error('Error claiming reward:', error);
    res.status(500).json({ error: 'Failed to claim reward' });
  }
});

export default router;
