import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'
import { z } from 'zod'

// Zod validation schema for creating a review
const createReviewSchema = z.object({
  sessionId: z.string(),
  revieweeId: z.string(),  // The user being rated (teacher or learner)
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  reviewText: z.string().optional(),
  teacherRating: z.number().min(1).max(5).optional(),  // Rating for teaching role
  learnerRating: z.number().min(1).max(5).optional(),  // Rating for learning role
})

// GET - Fetch reviews for a specific session
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params

    const reviews = await db.sessionReview.findMany({
      where: { sessionId },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        reviewee: {
          select: {
            id: true,
            name: true,
            avatar: true,
            averageRating: true,
            totalReviews: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Calculate average rating for this session
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0

    return NextResponse.json({
      reviews,
      averageRating: avgRating,
      totalReviews: reviews.length,
    })
  } catch (error) {
    console.error('Error fetching session reviews:', error)
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    )
  }
}

// POST - Create a new review for a session
export async function POST(request: NextRequest) {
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
    const validationResult = createReviewSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.format() },
        { status: 400 }
      )
    }

    const { sessionId, revieweeId, rating, reviewText, teacherRating, learnerRating } = validationResult.data

    // Prevent self-review
    if (userId === revieweeId) {
      return NextResponse.json(
        { error: 'You cannot rate yourself' },
        { status: 400 }
      )
    }

    // Check if session exists and is completed
    const session = await db.session.findUnique({
      where: { id: sessionId },
    })

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      )
    }

    if (session.status !== 'COMPLETED' && session.status !== 'COMPLETED') {
      return NextResponse.json(
        { error: 'Session must be completed before leaving a review' },
        { status: 400 }
      )
    }

    // Check if user was part of this session
    if (session.teacherId !== userId && session.learnerId !== userId) {
      return NextResponse.json(
        { error: 'You were not part of this session' },
        { status: 403 }
      )
    }

    // Check if user already reviewed this session
    const existingReview = await db.sessionReview.findUnique({
      where: {
        sessionId_reviewerId: {
          sessionId,
          reviewerId: userId,
        },
      },
    })

    if (existingReview) {
      return NextResponse.json(
        { error: 'You have already reviewed this session' },
        { status: 409 }
      )
    }

    // Create the review
    const review = await db.sessionReview.create({
      data: {
        sessionId,
        reviewerId: userId,
        revieweeId,
        rating,
        reviewText,
        teacherRating: teacherRating || null,
        learnerRating: learnerRating || null,
      },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        reviewee: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    })

    // Update reviewee's average rating and total reviews
    const allReviews = await db.sessionReview.findMany({
      where: { revieweeId },
    })

    const newTotalReviews = allReviews.length
    const newAverageRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / newTotalReviews

    await db.user.update({
      where: { id: revieweeId },
      data: {
        averageRating: newAverageRating,
        totalReviews: newTotalReviews,
      },
    })

    return NextResponse.json(review, { status: 201 })
  } catch (error) {
    console.error('Error creating session review:', error)
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    )
  }
}
