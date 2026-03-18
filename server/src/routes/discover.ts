import { Router, Request, Response } from 'express';
import { db } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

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

// GET /api/discover
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    
    // Parse query parameters
    const latitude = parseFloat(req.query.lat as string || '0');
    const longitude = parseFloat(req.query.lng as string || '0');
    const radiusKm = parseFloat(req.query.radius as string || '50');
    const page = parseInt(req.query.page as string || '1');
    const limit = parseInt(req.query.limit as string || '20');
    const locationMode = req.query.locationMode as string || 'nearby'; // 'nearby', 'global', 'city'
    const cityFilter = req.query.city as string || '';
    const skillFilter = req.query.skills ? (req.query.skills as string).split(',') : [];
    const skillType = req.query.skillType as string || 'both'; // 'teach', 'learn', 'both'
    const sortBy = req.query.sortBy as string || 'matchScore'; // 'distance', 'matchScore', 'recent'
    const excludeLiked = req.query.excludeLiked !== 'false'; // default true

    const currentUser = await db.user.findUnique({
      where: { id: userId },
      include: {
        teachSkills: { include: { skill: true } },
        learnSkills: { include: { skill: true } },
        likesGiven: true,
      },
    });

    if (!currentUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const likedUserIds = currentUser.likesGiven.map((match) => match.likeeId);
    const userTeachSkills = currentUser.teachSkills.map((ts) => ts.skill.name);
    const userLearnSkills = currentUser.learnSkills.map((ls) => ls.skill.name);

    // Build query conditions
    const whereConditions: any = {
      id: { not: userId },
    };

    // Exclude already liked users
    if (excludeLiked) {
      whereConditions.id.notIn = likedUserIds;
    }

    // Location filtering
    if (locationMode === 'city' && cityFilter) {
      whereConditions.city = { contains: cityFilter, mode: 'insensitive' };
    }

    // Skill filtering
    if (skillFilter.length > 0) {
      const skillConditions: any[] = [];
      
      if (skillType === 'teach' || skillType === 'both') {
        skillConditions.push({
          teachSkills: { some: { skill: { name: { in: skillFilter } } } }
        });
      }
      
      if (skillType === 'learn' || skillType === 'both') {
        skillConditions.push({
          learnSkills: { some: { skill: { name: { in: skillFilter } } } }
        });
      }

      if (skillConditions.length > 0) {
        whereConditions.OR = skillConditions;
      }
    }

    // Fetch all matching users
    const allUsers = await db.user.findMany({
      where: whereConditions,
      include: {
        teachSkills: { include: { skill: true } },
        learnSkills: { include: { skill: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate distance and match scores
    let usersWithMetadata = allUsers.map((user) => {
      let distance = 0;
      let hasLocation = false;
      
      if (latitude && longitude && user.latitude && user.longitude) {
        distance = calculateDistance(latitude, longitude, user.latitude, user.longitude);
        hasLocation = true;
      }

      const matchTeachSkills = user.teachSkills.map((ts) => ts.skill.name);
      const matchLearnSkills = user.learnSkills.map((ls) => ls.skill.name);
      const matchScore = calculateMatchScore(userTeachSkills, userLearnSkills, matchTeachSkills, matchLearnSkills);

      const { password, fcmToken, refreshTokens, ...userSafe } = user as any;
      return {
        ...userSafe,
        distance: Math.round(distance * 10) / 10,
        hasLocation,
        matchScore,
      };
    });

    // Filter by radius for 'nearby' mode
    if (locationMode === 'nearby' && latitude && longitude) {
      usersWithMetadata = usersWithMetadata.filter(user => {
        if (!user.hasLocation) return true; // Include users without location
        return user.distance <= radiusKm;
      });
    }

    // Sort results
    usersWithMetadata.sort((a, b) => {
      switch (sortBy) {
        case 'distance':
          // Put users with location first, then sort by distance
          if (!a.hasLocation && !b.hasLocation) return 0;
          if (!a.hasLocation) return 1;
          if (!b.hasLocation) return -1;
          return a.distance - b.distance;
        case 'recent':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'matchScore':
        default:
          return b.matchScore - a.matchScore;
      }
    });

    // Paginate results
    const total = usersWithMetadata.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedUsers = usersWithMetadata.slice(startIndex, endIndex);

    res.json({
      users: paginatedUsers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: endIndex < total,
      },
    });
  } catch (error) {
    console.error('Discovery error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
