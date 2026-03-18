import { Router, Request, Response } from 'express';
import { db } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET /api/users — fetch all users or single user by ?id=
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.query.id as string | undefined;

    if (userId) {
      const user = await db.user.findUnique({
        where: { id: userId },
        include: {
          teachSkills: { include: { skill: true } },
          learnSkills: { include: { skill: true } },
        },
      });

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      const { password, ...userWithoutPassword } = user as any;
      res.json(userWithoutPassword);
      return;
    }

    const users = await db.user.findMany({
      include: {
        teachSkills: { include: { skill: true } },
        learnSkills: { include: { skill: true } },
      },
    });

    const sanitized = users.map(({ password, ...u }: any) => u);
    res.json(sanitized);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// PUT /api/users — update user profile
router.put('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { name, bio, avatar, city, country } = req.body;

    const user = await db.user.update({
      where: { id: req.userId },
      data: {
        ...(name !== undefined && { name }),
        ...(bio !== undefined && { bio }),
        ...(avatar !== undefined && { avatar }),
        ...(city !== undefined && { city }),
        ...(country !== undefined && { country }),
      },
      include: {
        teachSkills: { include: { skill: true } },
        learnSkills: { include: { skill: true } },
      },
    });

    const { password, ...userWithoutPassword } = user as any;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// PUT /api/users/location — update user location
router.put('/location', requireAuth, async (req: Request, res: Response) => {
  try {
    const { latitude, longitude, city, country } = req.body;

    if (latitude !== undefined && (latitude < -90 || latitude > 90)) {
      res.status(400).json({ error: 'Invalid latitude. Must be between -90 and 90' });
      return;
    }

    if (longitude !== undefined && (longitude < -180 || longitude > 180)) {
      res.status(400).json({ error: 'Invalid longitude. Must be between -180 and 180' });
      return;
    }

    const user = await db.user.update({
      where: { id: req.userId },
      data: {
        latitude: latitude ?? undefined,
        longitude: longitude ?? undefined,
        city: city ?? undefined,
        country: country ?? undefined,
        locationUpdatedAt: new Date(),
      },
      select: {
        id: true,
        latitude: true,
        longitude: true,
        city: true,
        country: true,
        locationUpdatedAt: true,
      },
    });

    res.json({ user });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/users?id=
router.delete('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.query.id as string;
    if (!userId) {
      res.status(400).json({ error: 'User ID required' });
      return;
    }

    await db.user.delete({ where: { id: userId } });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

export default router;
