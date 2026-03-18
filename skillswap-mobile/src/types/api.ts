import { User, UserWithDistance, Session, Reward, Skill } from './user';
import { Conversation, Message } from './chat';

// Auth responses
export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

// User responses
export interface UserResponse {
  user: User;
}

export interface UsersResponse {
  users: User[];
}

// Discovery responses
export interface DiscoverResponse {
  users: UserWithDistance[];
  pagination: Pagination;
}

// Discovery params
export interface DiscoverParams {
  latitude?: number;
  longitude?: number;
  radius?: number;
  page?: number;
  limit?: number;
  locationMode?: 'nearby' | 'global' | 'city';
  city?: string;
  skills?: string[];
  skillType?: 'teach' | 'learn' | 'both';
  sortBy?: 'distance' | 'matchScore' | 'recent';
}

// Match responses
export interface MatchResponse {
  match: {
    id: string;
    isMutual: boolean;
  };
}

export interface MatchesResponse {
  matches: Array<{
    user: User;
    matchScore: number;
  }>;
}

// Conversation responses
export interface ConversationsResponse {
  conversations: Conversation[];
}

export interface ConversationResponse {
  conversation: Conversation;
}

export interface MessagesResponse {
  messages: Message[];
  pagination: Pagination;
}

export interface MessageResponse {
  message: Message;
}

// Session responses
export interface SessionsResponse {
  sessions: Session[];
}

export interface SessionResponse {
  session: Session;
}

export interface MeetLinkResponse {
  meetLink: string;
  meetEventId: string;
}

// Session review responses
export interface SessionReviewResponse {
  review: SessionReview;
}

export interface SessionReviewsResponse {
  reviews: SessionReview[];
  averageRating: number;
  totalReviews: number;
}

export interface UserReviewsResponse {
  reviews: SessionReview[];
  statistics: {
    averageRating: number;
    averageTeacherRating: number | null;
    averageLearnerRating: number | null;
    totalReviews: number;
  };
}

// Session review types
export interface SessionReview {
  id: string;
  sessionId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  reviewText?: string;
  teacherRating?: number;
  learnerRating?: number;
  createdAt: string;
  reviewer: {
    id: string;
    name: string;
    avatar?: string;
  };
  reviewee: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export interface CreateReviewParams {
  sessionId: string;
  revieweeId: string;
  rating: number;
  reviewText?: string;
  teacherRating?: number;
  learnerRating?: number;
}

// Reward responses
export interface RewardsResponse {
  rewards: Reward[];
}

export interface RewardClaimResponse {
  success: boolean;
  user: User;
}

// Skill responses
export interface SkillsResponse {
  skills: Skill[];
}

// Location update
export interface LocationUpdateResponse {
  user: {
    id: string;
    latitude: number | null;
    longitude: number | null;
    city: string | null;
    country: string | null;
    locationUpdatedAt: string | null;
  };
}

// Pagination
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
  hasMore: boolean;
}

// Error response
export interface ApiError {
  error: string;
  message?: string;
  statusCode?: number;
}

// Generic API response wrapper
export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
}
