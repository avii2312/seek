import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'
import { z } from 'zod'

// Zod validation schema for skill updates
const updateSkillsSchema = z.object({
  teachSkills: z.array(z.object({
    name: z.string(),
    category: z.string().optional(),
    level: z.string().optional(),
  })).optional(),
  learnSkills: z.array(z.object({
    name: z.string(),
    category: z.string().optional(),
    level: z.string().optional(),
  })).optional(),
})

// GET - Fetch user's skills
export async function GET(request: NextRequest) {
  try {
    const userId = verifyAuth(request)
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        teachSkills: {
          include: { skill: true },
        },
        learnSkills: {
          include: { skill: true },
        },
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      teachSkills: user.teachSkills,
      learnSkills: user.learnSkills,
    })
  } catch (error) {
    console.error('Error fetching user skills:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user skills' },
      { status: 500 }
    )
  }
}

// PUT - Update user's skills
export async function PUT(request: NextRequest) {
  try {
    const userId = verifyAuth(request)
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()

    // Validate input with Zod
    const validationResult = updateSkillsSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.format() },
        { status: 400 }
      )
    }

    const { teachSkills, learnSkills } = validationResult.data

    // Delete existing skills
    await db.teachSkill.deleteMany({ where: { userId } })
    await db.learnSkill.deleteMany({ where: { userId } })

    // Create new teach skills
    if (teachSkills && teachSkills.length > 0) {
      for (const skill of teachSkills) {
        // First find or create the skill
        let skillRecord = await db.skill.findUnique({
          where: { name: skill.name },
        })

        if (!skillRecord) {
          skillRecord = await db.skill.create({
            data: { name: skill.name, category: skill.category || 'Other' },
          })
        }

        await db.teachSkill.create({
          data: {
            userId,
            skillId: skillRecord.id,
            level: skill.level || 'Beginner',
          },
        })
      }
    }

    // Create new learn skills
    if (learnSkills && learnSkills.length > 0) {
      for (const skill of learnSkills) {
        // First find or create the skill
        let skillRecord = await db.skill.findUnique({
          where: { name: skill.name },
        })

        if (!skillRecord) {
          skillRecord = await db.skill.create({
            data: { name: skill.name, category: skill.category || 'Other' },
          })
        }

        await db.learnSkill.create({
          data: {
            userId,
            skillId: skillRecord.id,
            level: skill.level || 'Beginner',
          },
        })
      }
    }

    // Fetch updated user with skills
    const updatedUser = await db.user.findUnique({
      where: { id: userId },
      include: {
        teachSkills: {
          include: { skill: true },
        },
        learnSkills: {
          include: { skill: true },
        },
      },
    })

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('Error updating user skills:', error)
    return NextResponse.json(
      { error: 'Failed to update user skills' },
      { status: 500 }
    )
  }
}
