import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const userId = verifyAuth(request);

    const body = await request.json().catch(() => ({}));
    const { refreshToken } = body;

    // If refresh token provided, delete it
    if (refreshToken) {
      await db.refreshToken.deleteMany({
        where: { token: refreshToken },
      });
    }

    // If authenticated, update user status and delete all their tokens
    if (userId) {
      await db.user.update({
        where: { id: userId },
        data: {
          isOnline: false,
          lastSeenAt: new Date(),
        },
      });

      // Optionally delete all refresh tokens for this user (logout from all devices)
      // Uncomment the following to enable:
      // await db.refreshToken.deleteMany({
      //   where: { userId },
      // });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
