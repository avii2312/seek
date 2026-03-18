/**
 * Simple in-memory rate limiter for API routes
 * Note: For production, use Redis-based rate limiting for distributed systems
 */

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// In-memory store (use Redis for production multi-instance deployments)
const rateLimitStore = new Map<string, RateLimitEntry>();

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 60000); // Clean up every minute

/**
 * Check if request exceeds rate limit
 * @param identifier - Unique identifier (IP address, user ID, etc.)
 * @param config - Rate limit configuration
 * @returns { isRateLimited: boolean, remaining: number, resetTime: number }
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = { windowMs: 60000, maxRequests: 100 }
): { isRateLimited: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const key = `ratelimit:${identifier}`;
  
  let entry = rateLimitStore.get(key);
  
  // Check if we need to reset the counter
  if (!entry || now > entry.resetTime) {
    entry = {
      count: 0,
      resetTime: now + config.windowMs,
    };
    rateLimitStore.set(key, entry);
  }
  
  entry.count++;
  
  const remaining = Math.max(0, config.maxRequests - entry.count);
  const isRateLimited = entry.count > config.maxRequests;
  
  return {
    isRateLimited,
    remaining,
    resetTime: entry.resetTime,
  };
}

/**
 * Get rate limit info from request
 */
export function getRateLimitIdentifier(request: Request): string {
  // Try to get user ID if authenticated
  const authHeader = request.headers.get('Authorization');
  if (authHeader) {
    // Use user ID prefix for authenticated users
    return `user:${authHeader.substring(0, 50)}`;
  }
  
  // Fall back to IP address
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0] : 'unknown';
  return `ip:${ip}`;
}

/**
 * Rate limit configurations for different endpoints
 */
export const RATE_LIMITS = {
  // Strict limits for auth endpoints
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 attempts per 15 minutes
  },
  // Moderate limits for write operations
  write: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 30,
  },
  // Generous limits for read operations
  read: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100,
  },
  // Very strict for password reset
  passwordReset: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 3,
  },
} as const;
