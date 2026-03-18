import { jwtDecode } from 'jwt-decode';
import { tokenStorage, storage } from './storage';
import { API_CONFIG, STORAGE_KEYS } from '../constants';
import { User, AuthResponse, RefreshTokenResponse } from '../types';

interface JWTPayload {
  userId: string;
  iat: number;
  exp: number;
}

class AuthService {
  private refreshPromise: Promise<boolean> | null = null;

  // Check if token is expired
  isTokenExpired(token: string): boolean {
    try {
      const decoded = jwtDecode<JWTPayload>(token);
      // Add 30 second buffer for network latency
      return decoded.exp * 1000 < Date.now() + 30000;
    } catch {
      return true;
    }
  }

  // Get user ID from token
  getUserIdFromToken(token: string): string | null {
    try {
      const decoded = jwtDecode<JWTPayload>(token);
      return decoded.userId;
    } catch {
      return null;
    }
  }

  // Register new user
  async register(data: {
    email: string;
    password: string;
    name?: string;
    city?: string;
    latitude?: number;
    longitude?: number;
    country?: string;
  }): Promise<AuthResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Registration failed');
      }

      const result: AuthResponse = await response.json();
      await this.handleAuthSuccess(result);
      return result;
    } catch (error: any) {
      if (error.name === 'AbortError') {
        throw new Error('Connection timeout. Please check your internet and try again.');
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // Login
  async login(email: string, password: string): Promise<AuthResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
    
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Login failed');
      }

      const result: AuthResponse = await response.json();
      await this.handleAuthSuccess(result);
      return result;
    } catch (error: any) {
      if (error.name === 'AbortError') {
        throw new Error('Connection timeout. Please check your internet and try again.');
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // Handle successful authentication
  private async handleAuthSuccess(result: AuthResponse): Promise<void> {
    await tokenStorage.setTokens(result.accessToken, result.refreshToken);
    await storage.setObject(STORAGE_KEYS.USER_DATA, result.user);
  }

  // Refresh tokens
  async refreshTokens(): Promise<boolean> {
    // Prevent multiple simultaneous refresh attempts
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.doRefresh();
    const result = await this.refreshPromise;
    this.refreshPromise = null;
    return result;
  }

  private async doRefresh(): Promise<boolean> {
    try {
      const refreshToken = await tokenStorage.getRefreshToken();
      if (!refreshToken) {
        return false;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        await this.logout();
        return false;
      }

      const result: RefreshTokenResponse = await response.json();
      await tokenStorage.setTokens(result.accessToken, result.refreshToken);
      return true;
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  }

  // Get valid access token (refreshes if needed)
  async getValidAccessToken(): Promise<string | null> {
    const accessToken = await tokenStorage.getAccessToken();

    if (!accessToken) {
      return null;
    }

    if (this.isTokenExpired(accessToken)) {
      const refreshed = await this.refreshTokens();
      if (!refreshed) {
        return null;
      }
      return tokenStorage.getAccessToken();
    }

    return accessToken;
  }

  // Logout
  async logout(): Promise<void> {
    try {
      const accessToken = await tokenStorage.getAccessToken();
      const refreshToken = await tokenStorage.getRefreshToken();

      if (accessToken) {
        await fetch(`${API_CONFIG.BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ refreshToken }),
        }).catch(() => {}); // Ignore errors
      }
    } finally {
      await tokenStorage.clearTokens();
      await storage.deleteItem(STORAGE_KEYS.USER_DATA);
    }
  }

  // Get current user from API
  async getCurrentUser(): Promise<User | null> {
    const accessToken = await this.getValidAccessToken();
    if (!accessToken) {
      return null;
    }

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          await this.logout();
        }
        return null;
      }

      const result = await response.json();
      await storage.setObject(STORAGE_KEYS.USER_DATA, result.user);
      return result.user;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  // Get cached user data
  async getCachedUser(): Promise<User | null> {
    return storage.getObject<User>(STORAGE_KEYS.USER_DATA);
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    const accessToken = await tokenStorage.getAccessToken();
    if (!accessToken) {
      return false;
    }

    if (this.isTokenExpired(accessToken)) {
      return this.refreshTokens();
    }

    return true;
  }
}

export const authService = new AuthService();
