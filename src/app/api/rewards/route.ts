import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch rewards
export async function GET() {
  try {
    const rewards = await db.reward.findMany({
      where: { available: true },
      orderBy: { cost: 'asc' }
    })
    
    return NextResponse.json(rewards)
  } catch (error) {
    console.error('Error fetching rewards:', error)
    return NextResponse.json({ error: 'Failed to fetch rewards' }, { status: 500 })
  }
}

// POST - Claim a reward
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, rewardId } = body

    // Validate input
    if (!userId || !rewardId) {
      return NextResponse.json(
        { error: 'Missing required fields: userId and rewardId are required' },
        { status: 400 }
      )
    }

    // Get the reward
    const reward = await db.reward.findUnique({
      where: { id: rewardId }
    })

    if (!reward) {
      return NextResponse.json({ error: 'Reward not found' }, { status: 404 })
    }

    if (!reward.available) {
      return NextResponse.json({ error: 'This reward is no longer available' }, { status: 400 })
    }

    // Get the user
    const user = await db.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if user has enough karma
    if (user.karmaPoints < reward.cost) {
      return NextResponse.json({ error: 'Not enough karma points' }, { status: 400 })
    }

    // Check if user already claimed this reward
    const existingClaim = await db.rewardClaim.findFirst({
      where: {
        userId,
        rewardId
      }
    })

    if (existingClaim) {
      return NextResponse.json(
        { error: 'You have already claimed this reward' },
        { status: 400 }
      )
    }

    // Create the claim and update user karma in transaction
    await db.$transaction([
      db.rewardClaim.create({
        data: {
          userId,
          rewardId
        }
      }),
      db.user.update({
        where: { id: userId },
        data: {
          karmaPoints: user.karmaPoints - reward.cost
        }
      })
    ])

    return NextResponse.json({ success: true, reward })
  } catch (error) {
    console.error('Error claiming reward:', error)
    return NextResponse.json({ error: 'Failed to claim reward' }, { status: 500 })
  }
}
