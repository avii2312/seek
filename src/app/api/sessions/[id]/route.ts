import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'
import { z } from 'zod'
import { notifySessionStatusUpdate } from '@/lib/push-notifications'

const updateSessionSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'RATING_PENDING', 'CANCELLED']).optional(),
  karmaEarned: z.number().optional(),
  meetLink: z.string().optional(),
  meetEventId: z.string().optional(),
})

// GET - Fetch a single session
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params
    const userId = verifyAuth(request)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const session = await db.session.findUnique({
      where: { id: sessionId },
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            avatar: true,
          }
        },
        learner: {
          select: {
            id: true,
            name: true,
            avatar: true,
          }
        },
      },
    })

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    // Check if user is part of this session
    if (session.teacherId !== userId && session.learnerId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json({ session })
  } catch (error) {
    console.error('Error fetching session:', error)
    return NextResponse.json({ error: 'Failed to fetch session' }, { status: 500 })
  }
}

// PUT - Update a session
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params
    const userId = verifyAuth(request)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validationResult = updateSessionSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.format() },
        { status: 400 }
      )
    }

    const { status, karmaEarned, meetLink, meetEventId } = validationResult.data

    // Get existing session
    const existingSession = await db.session.findUnique({
      where: { id: sessionId },
    })

    if (!existingSession) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    // Check if user is part of this session
    if (existingSession.teacherId !== userId && existingSession.learnerId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const session = await db.session.update({
      where: { id: sessionId },
      data: {
        ...(status && { status }),
        ...(karmaEarned !== undefined && { karmaEarned }),
        ...(meetLink && { meetLink }),
        ...(meetEventId && { meetEventId }),
      },
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            avatar: true,
          }
        },
        learner: {
          select: {
            id: true,
            name: true,
            avatar: true,
          }
        },
      },
    })

    // Send notification if status changed
    if (status && status !== existingSession.status) {
      const isTeacher = existingSession.teacherId === userId
      const otherUserId = isTeacher ? existingSession.learnerId : existingSession.teacherId
      const otherUser = await db.user.findUnique({
        where: { id: otherUserId },
        select: { name: true }
      })

      await notifySessionStatusUpdate(
        otherUserId,
        sessionId,
        status,
        otherUser?.name || 'Someone'
      )
    }

    return NextResponse.json({ session })
  } catch (error) {
    console.error('Error updating session:', error)
    return NextResponse.json({ error: 'Failed to update session' }, { status: 500 })
  }
}

// DELETE - Cancel/delete a session
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params
    const userId = verifyAuth(request)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get existing session
    const existingSession = await db.session.findUnique({
      where: { id: sessionId },
    })

    if (!existingSession) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    // Check if user is part of this session
    if (existingSession.teacherId !== userId && existingSession.learnerId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Soft delete - mark as cancelled
    const session = await db.session.update({
      where: { id: sessionId },
      data: { status: 'CANCELLED' },
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
          }
        },
        learner: {
          select: {
            id: true,
            name: true,
          }
        },
      },
    })

    // Notify the other user
    const isTeacher = existingSession.teacherId === userId
    const otherUserId = isTeacher ? existingSession.learnerId : existingSession.teacherId
    
    await notifySessionStatusUpdate(
      otherUserId,
      sessionId,
      'CANCELLED',
      session[isTeacher ? 'learner' : 'teacher']?.name || 'Someone'
    )

    return NextResponse.json({ session })
  } catch (error) {
    console.error('Error deleting session:', error)
    return NextResponse.json({ error: 'Failed to delete session' }, { status: 500 })
  }
}
