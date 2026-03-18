import { Router, Request, Response } from 'express';
import { db } from '../lib/db';
import { hashPassword } from '../lib/auth';

const router = Router();

// GET /api/seed — check if database is seeded
router.get('/', async (_req: Request, res: Response) => {
  try {
    const userCount = await db.user.count();
    const skillCount = await db.skill.count();
    const rewardCount = await db.reward.count();

    res.json({
      seeded: userCount > 0,
      counts: { users: userCount, skills: skillCount, rewards: rewardCount },
    });
  } catch (error) {
    console.error('Error checking seed status:', error);
    res.status(500).json({ error: 'Failed to check seed status' });
  }
});

// POST /api/seed — seed the database with initial data
router.post('/', async (_req: Request, res: Response) => {
  try {
    const existingUsers = await db.user.count();
    if (existingUsers > 0) {
      res.json({
        message: 'Database already seeded!',
        testUser: { email: 'test@seekho.com', password: 'password123' },
      });
      return;
    }

    // Create skills
    const skills = await Promise.all([
      db.skill.create({ data: { name: 'Guitar', category: 'Music' } }),
      db.skill.create({ data: { name: 'Piano', category: 'Music' } }),
      db.skill.create({ data: { name: 'Coding', category: 'Tech' } }),
      db.skill.create({ data: { name: 'Web Development', category: 'Tech' } }),
      db.skill.create({ data: { name: 'Python', category: 'Tech' } }),
      db.skill.create({ data: { name: 'React', category: 'Tech' } }),
      db.skill.create({ data: { name: 'Math', category: 'Academic' } }),
      db.skill.create({ data: { name: 'Physics', category: 'Academic' } }),
      db.skill.create({ data: { name: 'Spanish', category: 'Language' } }),
      db.skill.create({ data: { name: 'French', category: 'Language' } }),
      db.skill.create({ data: { name: 'Japanese', category: 'Language' } }),
      db.skill.create({ data: { name: 'Video Editing', category: 'Creative' } }),
      db.skill.create({ data: { name: 'Photography', category: 'Creative' } }),
      db.skill.create({ data: { name: 'Graphic Design', category: 'Creative' } }),
      db.skill.create({ data: { name: 'Skateboarding', category: 'Sports' } }),
      db.skill.create({ data: { name: 'Yoga', category: 'Sports' } }),
      db.skill.create({ data: { name: 'Cooking', category: 'Lifestyle' } }),
      db.skill.create({ data: { name: 'Meditation', category: 'Lifestyle' } }),
    ]);

    // Create test user with password
    const hashedPassword = await hashPassword('password123');
    const testUser = await db.user.create({
      data: {
        email: 'test@seekho.com',
        name: 'Test User',
        password: hashedPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=test',
        bio: 'Test account for login functionality testing',
        karmaPoints: 100,
        sessionsCompleted: 0,
        dayStreak: 1,
      },
    });

    // Create demo users
    const users = await Promise.all([
      db.user.create({
        data: {
          email: 'alex@seekho.com',
          name: 'Alex Chen',
          password: hashedPassword,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
          bio: 'Full-stack developer passionate about teaching coding. Love to learn creative skills!',
          karmaPoints: 450,
          sessionsCompleted: 23,
          dayStreak: 7,
        },
      }),
      db.user.create({
        data: {
          email: 'maya@seekho.com',
          name: 'Maya Rodriguez',
          password: hashedPassword,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=maya',
          bio: 'Professional skateboarder and photographer. Looking to expand my skillset!',
          karmaPoints: 380,
          sessionsCompleted: 19,
          dayStreak: 4,
        },
      }),
      db.user.create({
        data: {
          email: 'jordan@seekho.com',
          name: 'Jordan Lee',
          password: hashedPassword,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jordan',
          bio: 'Language enthusiast and tutor. Love meeting new people and exchanging knowledge!',
          karmaPoints: 520,
          sessionsCompleted: 31,
          dayStreak: 12,
        },
      }),
      db.user.create({
        data: {
          email: 'sam@seekho.com',
          name: 'Sam Taylor',
          password: hashedPassword,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sam',
          bio: 'Computer science student who loves teaching programming!',
          karmaPoints: 290,
          sessionsCompleted: 12,
          dayStreak: 3,
        },
      }),
    ]);

    // Assign skills
    await Promise.all([
      db.teachSkill.create({ data: { userId: users[0].id, skillId: skills[2].id, level: 'Advanced' } }),
      db.teachSkill.create({ data: { userId: users[0].id, skillId: skills[3].id, level: 'Advanced' } }),
      db.learnSkill.create({ data: { userId: users[0].id, skillId: skills[11].id, level: 'Beginner' } }),
      db.learnSkill.create({ data: { userId: users[0].id, skillId: skills[0].id, level: 'Beginner' } }),

      db.teachSkill.create({ data: { userId: users[1].id, skillId: skills[14].id, level: 'Advanced' } }),
      db.teachSkill.create({ data: { userId: users[1].id, skillId: skills[12].id, level: 'Advanced' } }),
      db.learnSkill.create({ data: { userId: users[1].id, skillId: skills[0].id, level: 'Beginner' } }),
      db.learnSkill.create({ data: { userId: users[1].id, skillId: skills[6].id, level: 'Beginner' } }),

      db.teachSkill.create({ data: { userId: users[2].id, skillId: skills[8].id, level: 'Advanced' } }),
      db.teachSkill.create({ data: { userId: users[2].id, skillId: skills[9].id, level: 'Advanced' } }),
      db.learnSkill.create({ data: { userId: users[2].id, skillId: skills[11].id, level: 'Beginner' } }),
      db.learnSkill.create({ data: { userId: users[2].id, skillId: skills[13].id, level: 'Beginner' } }),

      db.teachSkill.create({ data: { userId: users[3].id, skillId: skills[2].id, level: 'Advanced' } }),
      db.teachSkill.create({ data: { userId: users[3].id, skillId: skills[5].id, level: 'Advanced' } }),
      db.learnSkill.create({ data: { userId: users[3].id, skillId: skills[6].id, level: 'Beginner' } }),
      db.learnSkill.create({ data: { userId: users[3].id, skillId: skills[7].id, level: 'Beginner' } }),
    ]);

    // Create sessions
    await Promise.all([
      db.session.create({
        data: {
          skillTaught: 'Video Editing',
          skillLearned: 'Python Basics',
          date: new Date('2024-01-15'),
          duration: 60,
          status: 'completed',
          karmaEarned: 50,
          teacherId: users[0].id,
          learnerId: testUser.id,
        },
      }),
      db.session.create({
        data: {
          skillTaught: 'Guitar',
          skillLearned: 'Skateboarding Basics',
          date: new Date('2024-01-20'),
          duration: 60,
          status: 'completed',
          karmaEarned: 50,
          teacherId: users[1].id,
          learnerId: users[0].id,
        },
      }),
      db.session.create({
        data: {
          skillTaught: 'Math',
          skillLearned: 'Spanish Conversation',
          date: new Date('2024-01-25'),
          duration: 60,
          status: 'scheduled',
          karmaEarned: 0,
          teacherId: users[2].id,
          learnerId: users[3].id,
        },
      }),
    ]);

    // Create rewards
    await Promise.all([
      db.reward.create({ data: { name: 'Notion Pro', description: '1 month of Notion Pro', cost: 500, icon: '📝' } }),
      db.reward.create({ data: { name: 'Canva Premium', description: '1 month of Canva Premium', cost: 450, icon: '🎨' } }),
      db.reward.create({ data: { name: 'Spotify Premium', description: '1 month of Spotify Premium', cost: 400, icon: '🎵' } }),
      db.reward.create({ data: { name: 'AirPods Case', description: 'Enter to win AirPods case', cost: 300, icon: '🎧' } }),
      db.reward.create({ data: { name: 'Tech Keyboard', description: 'Enter to win RGB keyboard', cost: 800, icon: '⌨️' } }),
      db.reward.create({ data: { name: 'iPad Stand', description: 'Enter to win iPad stand', cost: 600, icon: '📱' } }),
    ]);

    res.status(201).json({
      message: 'Database seeded successfully',
      data: { users: users.length + 1, skills: skills.length, sessions: 3, rewards: 6 },
      testUser: { email: 'test@seekho.com', password: 'password123' },
    });
  } catch (error) {
    console.error('Error seeding database:', error);
    res.status(500).json({ error: 'Failed to seed database' });
  }
});

export default router;
