// Production-ready Security Utilities

import { createHash, randomBytes, timingSafeEqual } from 'crypto';

// ============ PASSWORD SECURITY ============

// Secure password hashing using bcrypt
export async function hashPassword(password: string): Promise<string> {
  const bcrypt = await import('bcryptjs');
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const bcrypt = await import('bcryptjs');
  return bcrypt.compare(password, hash);
}

// Password strength checker
export interface PasswordStrength {
  score: number; // 0-4
  feedback: string[];
  isStrong: boolean;
}

export function checkPasswordStrength(password: string): PasswordStrength {
  const feedback: string[] = [];
  let score = 0;

  // Length checks
  if (password.length >= 8) score += 1;
  else feedback.push('Use at least 8 characters');

  if (password.length >= 12) score += 1;
  else if (password.length >= 8) feedback.push('Consider using 12+ characters');

  // Character variety
  if (/[A-Z]/.test(password)) score += 1;
  else feedback.push('Add uppercase letters');

  if (/[a-z]/.test(password)) score += 1;
  else feedback.push('Add lowercase letters');

  if (/[0-9]/.test(password)) score += 1;
  else feedback.push('Add numbers');

  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  else feedback.push('Add special characters');

  return {
    score: Math.min(score, 4),
    feedback,
    isStrong: score >= 3,
  };
}

// ============ TOKEN SECURITY ============

// Generate secure random tokens
export function generateSecureToken(length: number = 32): string {
  return randomBytes(length).toString('hex');
}

// Generate API key
export function generateApiKey(prefix: string = 'sk_live'): string {
  const token = randomBytes(32).toString('base64url');
  return `${prefix}_${token}`;
}

// Validate token format
export function isValidTokenFormat(token: string): boolean {
  return /^[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.[A-Za-z0-9-_.+/=]*$/.test(token);
}

// ============ INPUT SANITIZATION ============

// Sanitize HTML to prevent XSS
export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// Sanitize for SQL (basic - use parameterized queries instead)
export function sanitizeForSql(input: string): string {
  return input.replace(/['";\\]/g, '');
}

// Validate and sanitize email
export function sanitizeEmail(email: string): string {
  return email.toLowerCase().trim().replace(/[^\w@.-]/g, '');
}

// ============ CRYPTOGRAPHY ============

// Create HMAC signature
export function createHmac(data: string, secret: string): string {
  const crypto = require('crypto');
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
}

// Verify HMAC signature
export function verifyHmac(data: string, signature: string, secret: string): boolean {
  const expected = createHmac(data, secret);
  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

// Hash data with SHA-256
export function sha256Hash(data: string): string {
  return createHash('sha256').update(data).digest('hex');
}

// Encrypt sensitive data (for storage)
export function encryptData(data: string, key: string): string {
  const crypto = require('crypto');
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(key), iv);
  
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

// Decrypt sensitive data
export function decryptData(encryptedData: string, key: string): string {
  const crypto = require('crypto');
  const [ivHex, authTagHex, encrypted] = encryptedData.split(':');
  
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  
  const decipher = crypto.createDecipheriv('aes-256-gcm', Buffer.from(key), iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

// ============ RATE LIMITING ============

// Simple in-memory rate limiter
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(
  key: string,
  maxRequests: number = 100,
  windowMs: number = 60000
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, resetTime: now + windowMs };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetTime: record.resetTime };
  }

  record.count++;
  return { allowed: true, remaining: maxRequests - record.count, resetTime: record.resetTime };
}

// ============ IP SECURITY ============

// Get client IP from request
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }
  
  return 'unknown';
}

// ============ SECURITY HEADERS ============

// Generate security headers for response
export function getSecurityHeaders(): Record<string, string> {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.seekho.app wss://socket.seekho.app;",
  };
}

// ============ ACCOUNT SECURITY ============

// Check if account should be locked
export interface AccountLockConfig {
  maxFailedAttempts: number;
  lockoutDurationMs: number;
  resetFailedAttemptsAfterMs: number;
}

const defaultLockConfig: AccountLockConfig = {
  maxFailedAttempts: 5,
  lockoutDurationMs: 15 * 60 * 1000, // 15 minutes
  resetFailedAttemptsAfterMs: 60 * 60 * 1000, // 1 hour
};

export function checkAccountLock(
  userId: string,
  failedAttemptsStore: Map<string, { count: number; lastFailedAt: number; lockedUntil?: number }>,
  config: AccountLockConfig = defaultLockConfig
): { locked: boolean; remainingTime?: number } {
  const record = failedAttemptsStore.get(userId);
  
  if (!record) {
    return { locked: false };
  }

  // Check if still locked
  if (record.lockedUntil && Date.now() < record.lockedUntil) {
    return { locked: true, remainingTime: record.lockedUntil - Date.now() };
  }

  // Check if should reset failed attempts
  if (Date.now() - record.lastFailedAt > config.resetFailedAttemptsAfterMs) {
    failedAttemptsStore.delete(userId);
    return { locked: false };
  }

  // Check if should lock
  if (record.count >= config.maxFailedAttempts) {
    const lockedUntil = Date.now() + config.lockoutDurationMs;
    record.lockedUntil = lockedUntil;
    return { locked: true, remainingTime: config.lockoutDurationMs };
  }

  return { locked: false };
}

export function recordFailedAttempt(
  userId: string,
  failedAttemptsStore: Map<string, { count: number; lastFailedAt: number; lockedUntil?: number }>
): void {
  const record = failedAttemptsStore.get(userId) || { count: 0, lastFailedAt: 0 };
  record.count += 1;
  record.lastFailedAt = Date.now();
  failedAttemptsStore.set(userId, record);
}

export function resetFailedAttempts(
  userId: string,
  failedAttemptsStore: Map<string, { count: number; lastFailedAt: number; lockedUntil?: number }>
): void {
  failedAttemptsStore.delete(userId);
}

// ============ AUDIT LOGGING ============

export interface AuditLogEntry {
  userId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  ip?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

export function createAuditLog(
  entry: Omit<AuditLogEntry, 'timestamp'>
): AuditLogEntry {
  return {
    ...entry,
    timestamp: new Date(),
  };
}

// Store audit logs (implement with your logging service)
export function logAuditEntry(entry: AuditLogEntry): void {
  // In production, send to audit logging service
  if (process.env.NODE_ENV !== 'production') {
    console.log('[AUDIT]', JSON.stringify(entry));
  }
}
