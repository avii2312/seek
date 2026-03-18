import { API_CONFIG } from '../constants';
import { authService } from './auth';
import {
  User,
  UserWithDistance,
  Session,
  Reward,
  Skill,
  Conversation,
  Message,
  DiscoverResponse,
  DiscoverParams,
  ConversationsResponse,
  MessagesResponse,
  SessionsResponse,
  RewardsResponse,
  SkillsResponse,
  LocationUpdateResponse,
  MeetLinkResponse,
  SessionReviewsResponse,
  UserReviewsResponse,
  CreateReviewParams,
} from '../types';

class ApiService {
  private baseUrl = API_CONFIG.BASE_URL;

  // Helper to make authenticated requests
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const accessToken = await authService.getValidAccessToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Merge additional headers from options
    if (options.headers) {
      const additionalHeaders = options.headers as Record<string, string>;
      Object.keys(additionalHeaders).forEach(key => {
        headers[key] = additionalHeaders[key];
      });
    }

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = 'Request failed';
      
      try {
        const error = await response.json();
        errorMessage = error.error || error.message || 'Request failed';
      } catch {
        // If JSON parsing fails, use status text
        errorMessage = response.statusText || 'Request failed';
      }

      if (response.status === 401) {
        // Token might be invalid, try to refresh
        const refreshed = await authService.refreshTokens();
        if (refreshed) {
          // Retry the request
          const newToken = await authService.getValidAccessToken();
          if (newToken) {
            headers['Authorization'] = `Bearer ${newToken}`;
            const retryResponse = await fetch(`${this.baseUrl}${endpoint}`, {
              ...options,
              headers,
            });
            if (retryResponse.ok) {
              return retryResponse.json();
            }
          }
        }
        // If refresh failed or retry failed, throw auth error
        throw new Error('Session expired. Please login again.');
      }

      if (response.status === 429) {
        throw new Error('Too many requests. Please try again later.');
      }

      if (response.status >= 500) {
        throw new Error('Server error. Please try again later.');
      }

      throw new Error(errorMessage);
    }

    return response.json();
  }

  // ==================== DISCOVERY ====================

  async discoverUsers(params: DiscoverParams): Promise<DiscoverResponse> {
    const searchParams = new URLSearchParams();
    if (params.latitude) searchParams.set('lat', params.latitude.toString());
    if (params.longitude) searchParams.set('lng', params.longitude.toString());
    if (params.radius) searchParams.set('radius', params.radius.toString());
    if (params.skills?.length) searchParams.set('skills', params.skills.join(','));
    if (params.city) searchParams.set('city', params.city);
    if (params.page) searchParams.set('page', params.page.toString());
    if (params.limit) searchParams.set('limit', params.limit.toString());
    if (params.locationMode) searchParams.set('locationMode', params.locationMode);
    if (params.skillType) searchParams.set('skillType', params.skillType);
    if (params.sortBy) searchParams.set('sortBy', params.sortBy);

    return this.request<DiscoverResponse>(`/discover?${searchParams.toString()}`);
  }

  // ==================== MATCHES ====================

  async likeUser(likeeId: string): Promise<{ match: { id: string; isMutual: boolean } }> {
    return this.request('/matches', {
      method: 'POST',
      body: JSON.stringify({ likeeId }),
    });
  }

  async getMatches(): Promise<{ matches: Array<{ user: User; matchScore: number }> }> {
    return this.request('/matches?type=matches');
  }

  // ==================== USERS ====================

  async updateUser(data: Partial<User>): Promise<{ user: User }> {
    return this.request('/users', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updateUserSkills(data: {
    teachSkills: Array<{ name: string; category?: string; level?: string }>;
    learnSkills: Array<{ name: string; category?: string; level?: string }>;
  }): Promise<{ user: User }> {
    return this.request('/users/skills', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async createSkill(data: { name: string; category: string }): Promise<Skill> {
    return this.request('/skills', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateLocation(data: {
    latitude: number;
    longitude: number;
    city?: string;
    country?: string;
  }): Promise<LocationUpdateResponse> {
    return this.request('/users/location', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // ==================== CONVERSATIONS ====================

  async getConversations(): Promise<ConversationsResponse> {
    return this.request('/conversations');
  }

  async createConversation(otherUserId: string): Promise<{ conversation: Conversation }> {
    return this.request('/conversations', {
      method: 'POST',
      body: JSON.stringify({ otherUserId }),
    });
  }

  async getConversation(id: string): Promise<{ conversation: Conversation }> {
    return this.request(`/conversations/${id}`);
  }

  async deleteConversation(id: string): Promise<{ success: boolean }> {
    return this.request(`/conversations/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== MESSAGES ====================

  async getMessages(
    conversationId: string,
    params?: { page?: number; limit?: number; before?: string }
  ): Promise<MessagesResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.before) searchParams.set('before', params.before);

    const query = searchParams.toString();
    return this.request(`/conversations/${conversationId}/messages${query ? `?${query}` : ''}`);
  }

  async sendMessage(
    conversationId: string,
    content: string,
    messageType: 'text' | 'image' | 'meet_link' = 'text'
  ): Promise<{ message: Message }> {
    return this.request(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content, messageType }),
    });
  }

  // ==================== SESSIONS ====================

  async getSessions(): Promise<SessionsResponse> {
    return this.request('/sessions');
  }

  async createSession(data: {
    teacherId: string;
    learnerId: string;
    skillTaught: string;
    skillLearned: string;
    date: string;
    duration: number;
  }): Promise<{ session: Session }> {
    return this.request('/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateSession(
    id: string,
    data: Partial<Session>
  ): Promise<{ session: Session }> {
    return this.request(`/sessions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async createMeetLink(sessionId: string): Promise<MeetLinkResponse> {
    return this.request(`/sessions/${sessionId}/meet`, {
      method: 'POST',
    });
  }

  // ==================== SESSION REVIEWS ====================

  async getSessionReviews(sessionId: string): Promise<SessionReviewsResponse> {
    return this.request(`/sessions/${sessionId}/reviews`);
  }

  async createSessionReview(data: CreateReviewParams): Promise<{ review: any }> {
    return this.request('/sessions/' + data.sessionId + '/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getUserReviews(userId: string): Promise<UserReviewsResponse> {
    return this.request(`/users/${userId}/reviews`);
  }

  // ==================== REWARDS ====================

  async getRewards(): Promise<RewardsResponse> {
    return this.request('/rewards');
  }

  async claimReward(rewardId: string): Promise<{ success: boolean; user: User }> {
    return this.request('/rewards', {
      method: 'POST',
      body: JSON.stringify({ rewardId }),
    });
  }

  // ==================== SKILLS ====================

  async getSkills(): Promise<SkillsResponse> {
    return this.request('/skills');
  }
}

export const apiService = new ApiService();
