import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'
import { z } from 'zod'
import { notifyNewMatch } from '@/lib/push-notifications'

// Helper to calculate match score
function calculateMatchScore(
  userTeachSkills: string[],
  userLearnSkills: string[],
  matchTeachSkills: string[],
  matchLearnSkills: string[]
): number {
  let score = 60; // Base score

  // +10 points for each skill overlap
  for (const skill of userLearnSkills) {
    if (matchTeachSkills.includes(skill)) {
      score += 10;
    }
  }

  for (const skill of userTeachSkills) {
    if (matchLearnSkills.includes(skill)) {
      score += 10;
    }
  }

  // Add some randomness for variety (0-5%)
  score += Math.random() * 5;

  return Math.min(Math.round(score), 98);
}

// Zod validation schema for creating a match/like
const createMatchSchema = z.object({
  likerId: z.string().optional(),
  likeeId: z.string(),
})

// GET - Fetch matches/discover users
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Support both query param (legacy) and JWT auth (mobile)
    let userId = searchParams.get('userId')

    if (!userId) {
      userId = verifyAuth(request)
    }

    const type = searchParams.get('type') // 'discover' or 'matches'

    if (type === 'matches' && userId) {
      // Get current user's skills for match score calculation
      const currentUser = await db.user.findUnique({
        where: { id: userId },
        include: {
          teachSkills: { include: { skill: true } },
          learnSkills: { include: { skill: true } },
        },
      })

      const userTeachSkills = currentUser?.teachSkills.map(ts => ts.skill.name) || []
      const userLearnSkills = currentUser?.learnSkills.map(ls => ls.skill.name) || []

      // Get mutual matches
      const matches = await db.match.findMany({
        where: {
          OR: [
            { likerId: userId },
            { likeeId: userId }
          ],
          isMutual: true
        },
        include: {
          liker: {
            include: {
              teachSkills: { include: { skill: true } },
              learnSkills: { include: { skill: true } }
            }
          },
          likee: {
            include: {
              teachSkills: { include: { skill: true } },
              learnSkills: { include: { skill: true } }
            }
          }
        }
      })

      // Format matches for frontend with match scores
      const formattedMatches = matches.map(match => {
        const otherUser = match.likerId === userId ? match.likee : match.liker
        const matchTeachSkills = otherUser.teachSkills.map(ts => ts.skill.name)
        const matchLearnSkills = otherUser.learnSkills.map(ls => ls.skill.name)

        const matchScore = calculateMatchScore(
          userTeachSkills,
          userLearnSkills,
          matchTeachSkills,
          matchLearnSkills
        )

        // Remove password from response
        const { password, ...userWithoutPassword } = otherUser as any

        return {
          user: userWithoutPassword,
          matchId: match.id,
          matchScore,
        }
      })

      return NextResponse.json({ matches: formattedMatches })
    }

    if (userId) {
      // Discover users who haven't been liked by this user
      const likedUserIds = await db.match.findMany({
        where: { likerId: userId },
        select: { likeeId: true }
      }).then(matches => matches.map(m => m.likeeId))

      const discoverUsers = await db.user.findMany({
        where: {
          id: { not: userId, notIn: likedUserIds }
        },
        include: {
          teachSkills: {
            include: { skill: true }
          },
          learnSkills: {
            include: { skill: true }
          }
        },
        take: 10
      })

      return NextResponse.json(discoverUsers)
    }

    return NextResponse.json([])
  } catch (error) {
    console.error('Error fetching matches:', error)
    return NextResponse.json({ error: 'Failed to fetch matches' }, { status: 500 })
  }
}

// POST - Like a user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input with Zod
    const validationResult = createMatchSchema.safeParse(body)
    
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.format() },
        { status: 400 }
      )
    }
    
    let { likerId, likeeId } = validationResult.data

    // Support JWT auth for mobile
    if (!likerId) {
      const authUserId = verifyAuth(request)
      if (authUserId) {
        likerId = authUserId
      }
    }

    if (!likerId || !likeeId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if the likee has already liked the liker
    const existingReverseLike = await db.match.findUnique({
      where: {
        likerId_likeeId: {
          likerId: likeeId,
          likeeId: likerId
        }
      }
    })

    if (existingReverseLike) {
      // Make it a mutual match
      const match = await db.match.update({
        where: { id: existingReverseLike.id },
        data: { isMutual: true }
      })

      // Also create the reverse match entry if it doesn't exist
      await db.match.upsert({
        where: {
          likerId_likeeId: {
            likerId: likerId,
            likeeId: likeeId
          }
        },
        update: { isMutual: true },
        create: {
          likerId: likerId,
          likeeId: likeeId,
          isMutual: true
        }
      })

      // Create a conversation for the mutual match
      const [user1Id, user2Id] = [likerId, likeeId].sort()
      await db.conversation.upsert({
        where: {
          user1Id_user2Id: { user1Id, user2Id }
        },
        update: {},
        create: {
          user1Id,
          user2Id,
        }
      })

      // Get the liker user name for notification
      const likerUser = await db.user.findUnique({
        where: { id: likerId },
        select: { name: true }
      })

      // Send notification to the likee that they have a new mutual match
      await notifyNewMatch(likeeId, match.id, likerUser?.name || 'Someone')

      return NextResponse.json({ match: { id: match.id, isMutual: true } })
    }

    // Create new like
    const match = await db.match.create({
      data: {
        likerId,
        likeeId
      }
    })

    return NextResponse.json({ match: { id: match.id, isMutual: false } }, { status: 201 })
  } catch (error) {
    console.error('Error creating match:', error)
    return NextResponse.json({ error: 'Failed to create match' }, { status: 500 })
  }
}
