// Production-ready Form Validation Schemas using Zod

import { z } from 'zod';

// Password requirements for security
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

// Email validation with strict format
const emailSchema = z
  .string()
  .email('Please enter a valid email address')
  .toLowerCase()
  .transform(email => email.trim());

// Name validation
const nameSchema = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(50, 'Name must be less than 50 characters')
  .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes');

// Phone number (optional, flexible format)
const phoneSchema = z
  .string()
  .optional()
  .refine(val => !val || /^[+]?[0-9\s-()]{7,20}$/.test(val), {
    message: 'Please enter a valid phone number',
  });

// ============ AUTH SCHEMAS ============

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  name: nameSchema,
  city: z.string().optional(),
  country: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  agreedToTerms: z.boolean().refine(val => val === true, {
    message: 'You must agree to the terms and conditions',
  }),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// ============ PROFILE SCHEMAS ============

export const profileUpdateSchema = z.object({
  name: nameSchema.optional(),
  bio: z.string().max(500, 'Bio must be less than 500 characters').optional(),
  avatar: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  city: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

// ============ SKILL SCHEMAS ============

export const skillLevelEnum = z.enum(['Beginner', 'Intermediate', 'Advanced', 'Expert']);

export const teachSkillSchema = z.object({
  skillName: z.string().min(1, 'Skill name is required').max(100),
  category: z.string().min(1, 'Category is required').max(50),
  level: skillLevelEnum,
  description: z.string().max(500).optional(),
});

export type TeachSkillInput = z.infer<typeof teachSkillSchema>;

export const learnSkillSchema = z.object({
  skillName: z.string().min(1, 'Skill name is required').max(100),
  category: z.string().min(1, 'Category is required').max(50),
  level: skillLevelEnum,
  goals: z.string().max(500).optional(),
});

export type LearnSkillInput = z.infer<typeof learnSkillSchema>;

// ============ SESSION SCHEMAS ============

export const createSessionSchema = z.object({
  teacherId: z.string().cuid('Invalid user ID'),
  skillTaught: z.string().min(1, 'Skill to teach is required'),
  skillLearned: z.string().min(1, 'Skill to learn is required'),
  date: z.string().datetime('Please select a valid date and time'),
  duration: z.number().min(15, 'Session must be at least 15 minutes').max(180, 'Session must be less than 3 hours'),
  notes: z.string().max(1000).optional(),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;

export const sessionReviewSchema = z.object({
  sessionId: z.string().cuid('Invalid session ID'),
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  reviewText: z.string().max(1000).optional(),
  teacherRating: z.number().min(1).max(5).optional(),
  learnerRating: z.number().min(1).max(5).optional(),
});

export type SessionReviewInput = z.infer<typeof sessionReviewSchema>;

// ============ MATCH SCHEMAS ============

export const likeUserSchema = z.object({
  likeeId: z.string().cuid('Invalid user ID'),
});

export type LikeUserInput = z.infer<typeof likeUserSchema>;

// ============ MESSAGE SCHEMAS ============

export const sendMessageSchema = z.object({
  conversationId: z.string().cuid('Invalid conversation ID'),
  content: z.string().min(1, 'Message cannot be empty').max(5000, 'Message too long'),
  messageType: z.enum(['text', 'image', 'meet_link']).default('text'),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;

// ============ REWARD SCHEMAS ============

export const claimRewardSchema = z.object({
  rewardId: z.string().cuid('Invalid reward ID'),
});

export type ClaimRewardInput = z.infer<typeof claimRewardSchema>;

// ============ LOCATION SCHEMAS ============

export const updateLocationSchema = z.object({
  latitude: z.number().min(-90, 'Invalid latitude').max(90, 'Invalid latitude'),
  longitude: z.number().min(-180, 'Invalid longitude').max(180, 'Invalid longitude'),
  city: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
});

export type UpdateLocationInput = z.infer<typeof updateLocationSchema>;

// ============ API RESPONSE SCHEMAS ============

export const apiResponseSchema = <T>(dataSchema: z.ZodType<T>) =>
  z.object({
    success: z.boolean(),
    data: dataSchema.optional(),
    error: z.string().optional(),
    message: z.string().optional(),
  });

// ============ VALIDATION HELPER ============

export function validateFormData<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string[]> } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  const errors: Record<string, string[]> = {};
  
  for (const [key, value] of Object.entries(result.error.flatten().fieldErrors)) {
    errors[key] = value as string[];
  }
  
  return { success: false, errors };
}
