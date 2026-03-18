import { Router, Request, Response } from 'express';
import { db } from '../lib/db';
import {
  hashPassword,
  verifyPassword,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiry,
} from '../lib/auth';
import { requireAuth } from '../middleware/auth';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name, city, latitude, longitude, country, teachSkills, learnSkills } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Invalid email format' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }

    const existingUser = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      res.status(409).json({ error: 'User with this email already exists' });
      return;
    }

    const hashedPassword = await hashPassword(password);

    const user = await db.user.create({
      data: {
        email: email.toLowerCase(),
        password: hashedPassword,
        name: name || null,
        city: city || null,
        country: country || null,
        latitude: latitude || null,
        longitude: longitude || null,
        locationUpdatedAt: latitude && longitude ? new Date() : null,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`,
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        bio: true,
        karmaPoints: true,
        sessionsCompleted: true,
        dayStreak: true,
        city: true,
        country: true,
        latitude: true,
        longitude: true,
        createdAt: true,
      },
    });

    // Create user's teach skills
    if (teachSkills && teachSkills.length > 0) {
      for (const skillName of teachSkills) {
        let skill = await db.skill.findUnique({
          where: { name: skillName },
        });
        
        if (!skill) {
          skill = await db.skill.create({
            data: { name: skillName, category: 'Other' },
          });
        }
        
        await db.teachSkill.create({
          data: {
            userId: user.id,
            skillId: skill.id,
            level: 'Beginner',
          },
        });
      }
    }

    // Create user's learn skills
    if (learnSkills && learnSkills.length > 0) {
      for (const skillName of learnSkills) {
        let skill = await db.skill.findUnique({
          where: { name: skillName },
        });
        
        if (!skill) {
          skill = await db.skill.create({
            data: { name: skillName, category: 'Other' },
          });
        }
        
        await db.learnSkill.create({
          data: {
            userId: user.id,
            skillId: skill.id,
            level: 'Beginner',
          },
        });
      }
    }

    // Fetch user with skills for response
    const userWithSkills = await db.user.findUnique({
      where: { id: user.id },
      include: {
        teachSkills: { include: { skill: true } },
        learnSkills: { include: { skill: true } },
      },
    });

    const accessToken = generateAccessToken(userWithSkills!.id);
    const refreshToken = generateRefreshToken(userWithSkills!.id);

    await db.refreshToken.create({
      data: {
        token: refreshToken,
        userId: userWithSkills!.id,
        expiresAt: getRefreshTokenExpiry(),
      },
    });

    const { password: _, ...userWithoutPassword } = userWithSkills!;
    res.status(201).json({ user: userWithoutPassword, accessToken, refreshToken });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        teachSkills: { include: { skill: true } },
        learnSkills: { include: { skill: true } },
      },
    });

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    if (!user.password) {
      res.status(401).json({ error: 'Please reset your password or contact support' });
      return;
    }

    const isValidPassword = await verifyPassword(password, user.password);
    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    await db.user.update({
      where: { id: user.id },
      data: { isOnline: true, lastSeenAt: new Date() },
    });

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    await db.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: getRefreshTokenExpiry(),
      },
    });

    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword, accessToken, refreshToken });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/logout
router.post('/logout', requireAuth, async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body || {};

    if (refreshToken) {
      await db.refreshToken.deleteMany({ where: { token: refreshToken } });
    }

    if (req.userId) {
      await db.user.update({
        where: { id: req.userId },
        data: { isOnline: false, lastSeenAt: new Date() },
      });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({ error: 'Refresh token is required' });
      return;
    }

    const payload = verifyRefreshToken(refreshToken);
    if (!payload) {
      res.status(401).json({ error: 'Invalid or expired refresh token' });
      return;
    }

    const storedToken = await db.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken) {
      res.status(401).json({ error: 'Refresh token not found' });
      return;
    }

    if (storedToken.expiresAt < new Date()) {
      await db.refreshToken.delete({ where: { id: storedToken.id } });
      res.status(401).json({ error: 'Refresh token has expired' });
      return;
    }

    // Token rotation
    await db.refreshToken.delete({ where: { id: storedToken.id } });

    const newAccessToken = generateAccessToken(storedToken.userId);
    const newRefreshToken = generateRefreshToken(storedToken.userId);

    await db.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: storedToken.userId,
        expiresAt: getRefreshTokenExpiry(),
      },
    });

    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = await db.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        bio: true,
        karmaPoints: true,
        sessionsCompleted: true,
        dayStreak: true,
        city: true,
        country: true,
        latitude: true,
        longitude: true,
        isOnline: true,
        lastSeenAt: true,
        createdAt: true,
        updatedAt: true,
        teachSkills: { include: { skill: true } },
        learnSkills: { include: { skill: true } },
      },
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    await db.user.update({
      where: { id: req.userId },
      data: { lastSeenAt: new Date() },
    });

    res.json({ user });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
