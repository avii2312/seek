import { Router, Request, Response } from 'express';
import { db } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET /api/users/skills — get user's skills
router.get('/skills', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = await db.user.findUnique({
      where: { id: req.userId },
      include: {
        teachSkills: { include: { skill: true } },
        learnSkills: { include: { skill: true } },
      },
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      teachSkills: user.teachSkills,
      learnSkills: user.learnSkills,
    });
  } catch (error) {
    console.error('Error fetching user skills:', error);
    res.status(500).json({ error: 'Failed to fetch user skills' });
  }
});

// PUT /api/users/skills — update user's skills
router.put('/skills', requireAuth, async (req: Request, res: Response) => {
  try {
    const { teachSkills, learnSkills } = req.body;

    // Delete existing skills
    await db.teachSkill.deleteMany({ where: { userId: req.userId } });
    await db.learnSkill.deleteMany({ where: { userId: req.userId } });

    // Create new teach skills
    if (teachSkills && teachSkills.length > 0) {
      for (const skill of teachSkills) {
        // First find or create the skill
        let skillRecord = await db.skill.findUnique({
          where: { name: skill.name },
        });

        if (!skillRecord) {
          skillRecord = await db.skill.create({
            data: { name: skill.name, category: skill.category || 'Other' },
          });
        }

        await db.teachSkill.create({
          data: {
            userId: req.userId!,
            skillId: skillRecord.id,
            level: skill.level || 'Beginner',
          },
        });
      }
    }

    // Create new learn skills
    if (learnSkills && learnSkills.length > 0) {
      for (const skill of learnSkills) {
        // First find or create the skill
        let skillRecord = await db.skill.findUnique({
          where: { name: skill.name },
        });

        if (!skillRecord) {
          skillRecord = await db.skill.create({
            data: { name: skill.name, category: skill.category || 'Other' },
          });
        }

        await db.learnSkill.create({
          data: {
            userId: req.userId!,
            skillId: skillRecord.id,
            level: skill.level || 'Beginner',
          },
        });
      }
    }

    // Fetch updated user with skills
    const updatedUser = await db.user.findUnique({
      where: { id: req.userId },
      include: {
        teachSkills: { include: { skill: true } },
        learnSkills: { include: { skill: true } },
      },
    });

    const { password, ...userWithoutPassword } = updatedUser as any;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Error updating user skills:', error);
    res.status(500).json({ error: 'Failed to update user skills' });
  }
});

export default router;
