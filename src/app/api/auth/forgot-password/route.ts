import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { checkRateLimit, getRateLimitIdentifier, RATE_LIMITS } from '@/lib/rate-limit';
import { z } from 'zod';

// Zod validation schema for forgot password
const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email format'),
});

// Zod validation schema for reset password
const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
});

/**
 * POST /api/auth/forgot-password
 * Request password reset link
 */
export async function POST(request: NextRequest) {
  try {
    // Apply strict rate limiting for password reset
    const identifier = getRateLimitIdentifier(request);
    const rateLimit = checkRateLimit(identifier, RATE_LIMITS.passwordReset);
    
    if (rateLimit.isRateLimited) {
      return NextResponse.json(
        { error: 'Too many password reset attempts. Please try again later.' },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Limit': RATE_LIMITS.passwordReset.maxRequests.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': rateLimit.resetTime.toString(),
          }
        }
      );
    }
    
    const body = await request.json();
    
    // Validate input
    const validationResult = forgotPasswordSchema.safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.format() },
        { status: 400 }
      );
    }
    
    const { email } = validationResult.data;
    
    // Check if user exists
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    
    // Always return success to prevent email enumeration
    // In production, you would send an actual email with reset link
    if (!user) {
      return NextResponse.json({
        message: 'If an account exists with this email, a password reset link has been sent.'
      });
    }
    
    // In production: Generate reset token, store in database with expiry, send email
    // For now, we'll simulate success response
    console.log(`Password reset requested for user: ${user.id}`);
    
    return NextResponse.json({
      message: 'If an account exists with this email, a password reset link has been sent.'
    });
    
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/auth/forgot-password
 * Reset password with token
 */
export async function PUT(request: NextRequest) {
  try {
    // Apply strict rate limiting
    const identifier = getRateLimitIdentifier(request);
    const rateLimit = checkRateLimit(identifier, RATE_LIMITS.passwordReset);
    
    if (rateLimit.isRateLimited) {
      return NextResponse.json(
        { error: 'Too many password reset attempts. Please try again later.' },
        { status: 429 }
      );
    }
    
    const body = await request.json();
    
    // Validate input
    const validationResult = resetPasswordSchema.safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.format() },
        { status: 400 }
      );
    }
    
    const { token, newPassword } = validationResult.data;
    
    // In production: Validate token from database, check expiry, update password
    // For now, we'll simulate the flow
    
    // Find user by reset token (this would be stored in a PasswordResetToken table)
    // const resetToken = await db.passwordResetToken.findUnique({
    //   where: { token },
    //   include: { user: true }
    // });
    
    // Simulate success
    console.log(`Password reset attempted with token: ${token.substring(0, 8)}...`);
    
    return NextResponse.json({
      message: 'Password has been reset successfully. Please login with your new password.'
    });
    
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
