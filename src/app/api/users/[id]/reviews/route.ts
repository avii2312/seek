import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch reviews received by a specific user
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params

    const reviews = await db.sessionReview.findMany({
      where: { revieweeId: userId },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        session: {
          select: {
            id: true,
            skillTaught: true,
            skillLearned: true,
            date: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Calculate average ratings
    const avgOverall = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0

    const avgTeacherRating = reviews.filter(r => r.teacherRating).length > 0
      ? reviews.filter(r => r.teacherRating).reduce((sum, r) => sum + (r.teacherRating || 0), 0) / reviews.filter(r => r.teacherRating).length
      : null

    const avgLearnerRating = reviews.filter(r => r.learnerRating).length > 0
      ? reviews.filter(r => r.learnerRating).reduce((sum, r) => sum + (r.learnerRating || 0), 0) / reviews.filter(r => r.learnerRating).length
      : null

    return NextResponse.json({
      reviews,
      statistics: {
        averageRating: avgOverall,
        averageTeacherRating: avgTeacherRating,
        averageLearnerRating: avgLearnerRating,
        totalReviews: reviews.length,
      },
    })
  } catch (error) {
    console.error('Error fetching user reviews:', error)
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    )
  }
}
