export * from './colors';
export * from './typography';
export * from './animations';

// API Configuration
// These values are overridden by environment variables in .env
// For local development: http://localhost:3000/api
// For production: Update EXPO_PUBLIC_API_URL in .env to your cPanel domain
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';
const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || 'http://localhost:3000';

export const API_CONFIG = {
  BASE_URL: API_URL,
  SOCKET_URL: SOCKET_URL,
  TIMEOUT: 30000,
};

// App Constants
export const APP_CONFIG = {
  APP_NAME: 'Seekho',
  VERSION: '1.0.0',
  DEFAULT_RADIUS_KM: 50,
  MAX_RADIUS_KM: 200,
  MIN_RADIUS_KM: 5,
  MESSAGES_PER_PAGE: 50,
  USERS_PER_PAGE: 10,
};

// Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'seekho_access_token',
  REFRESH_TOKEN: 'seekho_refresh_token',
  USER_DATA: 'seekho_user_data',
  ONBOARDED: 'seekho_onboarded',
  THEME: 'seekho_theme',
  LOCATION_RADIUS: 'seekho_location_radius',
};
