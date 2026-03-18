import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'
import { z } from 'zod'

// Zod validation schema for skill creation
const createSkillSchema = z.object({
  name: z.string().min(1, 'Skill name is required').max(50, 'Skill name too long'),
  category: z.string().min(1, 'Category is required').max(50, 'Category too long'),
})

// GET - Fetch all skills (public endpoint)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')

    const where: any = {}
    
    if (category) {
      where.category = category
    }
    
    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive'
      }
    }

    const skills = await db.skill.findMany({
      where,
      orderBy: { name: 'asc' }
    })

    // Get categories for filtering
    const categories = await db.skill.groupBy({
      by: ['category'],
      _count: { id: true },
      orderBy: { category: 'asc' }
    })

    return NextResponse.json({
      skills,
      categories: categories.map(c => ({
        name: c.category,
        count: c._count.id
      }))
    })
  } catch (error) {
    console.error('Error fetching skills:', error)
    return NextResponse.json({ error: 'Failed to fetch skills' }, { status: 500 })
  }
}

// POST - Create a new skill (requires authentication)
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const userId = verifyAuth(request)
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    
    // Validate input
    const validationResult = createSkillSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.format() },
        { status: 400 }
      )
    }

    const { name, category } = validationResult.data

    // Check if skill already exists
    const existingSkill = await db.skill.findUnique({
      where: { name: name.trim() }
    })

    if (existingSkill) {
      return NextResponse.json(
        { error: 'Skill already exists', skill: existingSkill },
        { status: 409 }
      )
    }

    // Create skill
    const skill = await db.skill.create({
      data: {
        name: name.trim(),
        category: category.trim()
      }
    })

    return NextResponse.json(skill, { status: 201 })
  } catch (error) {
    console.error('Error creating skill:', error)
    return NextResponse.json({ error: 'Failed to create skill' }, { status: 500 })
  }
}

// DELETE - Delete a skill (requires authentication, admin only in future)
export async function DELETE(request: NextRequest) {
  try {
    const userId = verifyAuth(request)
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const skillId = searchParams.get('id')

    if (!skillId) {
      return NextResponse.json({ error: 'Skill ID required' }, { status: 400 })
    }

    // Check if skill is being used
    const teachCount = await db.teachSkill.count({ where: { skillId } })
    const learnCount = await db.learnSkill.count({ where: { skillId } })

    if (teachCount > 0 || learnCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete skill that is being used by users' },
        { status: 400 }
      )
    }

    await db.skill.delete({ where: { id: skillId } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting skill:', error)
    return NextResponse.json({ error: 'Failed to delete skill' }, { status: 500 })
  }
}
