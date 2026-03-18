// Production-ready API Error Handler Utility

import { ZodError } from 'zod';

// Custom error class for API errors
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly details?: Record<string, string[]>;
  public readonly code?: string;

  constructor(
    message: string,
    statusCode: number = 500,
    details?: Record<string, string[]>,
    code?: string
  ) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.code = code;
    this.name = 'ApiError';
  }
}

// Error types for better handling
export type ErrorType = 
  | 'validation_error'
  | 'authentication_error'
  | 'authorization_error'
  | 'not_found'
  | 'conflict'
  | 'rate_limit'
  | 'internal_error'
  | 'bad_request';

// Map HTTP status codes to error types
function getErrorType(statusCode: number): ErrorType {
  switch (statusCode) {
    case 400:
      return 'bad_request';
    case 401:
      return 'authentication_error';
    case 403:
      return 'authorization_error';
    case 404:
      return 'not_found';
    case 409:
      return 'conflict';
    case 429:
      return 'rate_limit';
    default:
      return 'internal_error';
  }
}

// Format Zod validation errors
function formatZodErrors(error: ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};
  
  for (const [key, value] of Object.entries(error.flatten().fieldErrors)) {
    formatted[key] = value as string[];
  }
  
  return formatted;
}

// Client-safe error messages
const clientSafeMessages: Record<ErrorType, string> = {
  validation_error: 'Please check your input and try again.',
  authentication_error: 'Please log in to continue.',
  authorization_error: 'You do not have permission to perform this action.',
  not_found: 'The requested resource was not found.',
  conflict: 'This resource already exists.',
  rate_limit: 'Too many requests. Please try again later.',
  internal_error: 'Something went wrong. Please try again.',
  bad_request: 'Invalid request. Please check your input.',
};

// Create a formatted error response
export function createErrorResponse(
  message: string,
  statusCode: number,
  details?: Record<string, string[]>,
  code?: string
) {
  const errorType = getErrorType(statusCode);
  
  const response: {
    error: string;
    code?: string;
    details?: Record<string, string[]>;
    timestamp: string;
    requestId?: string;
  } = {
    error: message,
    timestamp: new Date().toISOString(),
  };

  if (code) {
    response.code = code;
  }

  if (details && Object.keys(details).length > 0) {
    response.details = details;
  }

  // Add request ID for debugging (can be used for support)
  if (process.env.NODE_ENV === 'production') {
    response.requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  return response;
}

// Handle API errors in Next.js Route Handlers
export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    return {
      statusCode: error.statusCode,
      body: createErrorResponse(
        error.message,
        error.statusCode,
        error.details,
        error.code
      ),
    };
  }

  if (error instanceof ZodError) {
    return {
      statusCode: 400,
      body: createErrorResponse(
        'Validation failed',
        400,
        formatZodErrors(error),
        'validation_error'
      ),
    };
  }

  if (error instanceof Error) {
    // Log the full error in development
    if (process.env.NODE_ENV === 'development') {
      console.error('API Error:', error);
    }

    return {
      statusCode: 500,
      body: createErrorResponse(
        'Internal server error',
        500,
        undefined,
        'internal_error'
      ),
    };
  }

  // Handle unknown errors
  console.error('Unknown error:', error);
  return {
    statusCode: 500,
    body: createErrorResponse(
      'An unexpected error occurred',
      500,
      undefined,
      'internal_error'
    ),
  };
}

// Client-side error handling
export function getClientErrorMessage(errorType: ErrorType): string {
  return clientSafeMessages[errorType] || clientSafeMessages.internal_error;
}

// Parse API error for client
export function parseApiError(error: unknown): {
  message: string;
  details?: Record<string, string[]>;
  code?: string;
} {
  if (typeof error === 'object' && error !== null && 'error' in error) {
    const apiError = error as {
      error: string;
      details?: Record<string, string[]>;
      code?: string;
    };
    return {
      message: apiError.error,
      details: apiError.details,
      code: apiError.code,
    };
  }

  if (error instanceof Error) {
    return { message: error.message };
  }

  return { message: 'An unexpected error occurred' };
}

// Validate required environment variables
export function validateEnv(requiredVars: string[]): void {
  const missing = requiredVars.filter(v => !process.env[v]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

// Rate limiting helper (simple in-memory implementation)
// For production, use Redis or similar
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(
  identifier: string,
  maxRequests: number = 100,
  windowMs: number = 60000
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const record = rateLimitMap.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, resetTime: now + windowMs };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetTime: record.resetTime };
  }

  record.count++;
  return { allowed: true, remaining: maxRequests - record.count, resetTime: record.resetTime };
}

// Clean up expired rate limit entries periodically
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of rateLimitMap.entries()) {
      if (now > value.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }, 60000); // Clean up every minute
}
