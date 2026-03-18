import { Router, Request, Response } from 'express';
import { db } from '../lib/db';

const router = Router();

// GET /api/skills
router.get('/', async (_req: Request, res: Response) => {
  try {
    const skills = await db.skill.findMany({ orderBy: { name: 'asc' } });
    res.json(skills);
  } catch (error) {
    console.error('Error fetching skills:', error);
    res.status(500).json({ error: 'Failed to fetch skills' });
  }
});

// POST /api/skills
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, category } = req.body;
    const skill = await db.skill.create({ data: { name, category } });
    res.status(201).json(skill);
  } catch (error) {
    console.error('Error creating skill:', error);
    res.status(500).json({ error: 'Failed to create skill' });
  }
});

export default router;
