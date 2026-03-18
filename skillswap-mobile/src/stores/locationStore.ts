import { create } from 'zustand';
import * as Location from 'expo-location';
import { storage } from '../services/storage';
import { apiService } from '../services/api';
import { APP_CONFIG, STORAGE_KEYS } from '../constants';

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  country: string | null;
  radius: number;
  hasPermission: boolean | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setLocation: (location: { latitude: number; longitude: number }) => void;
  setRadius: (radius: number) => Promise<void>;
  requestPermission: () => Promise<boolean>;
  getCurrentLocation: () => Promise<{ latitude: number; longitude: number } | null>;
  updateLocationOnServer: () => Promise<void>;
  loadSavedRadius: () => Promise<void>;
}

export const useLocationStore = create<LocationState>((set, get) => ({
  latitude: null,
  longitude: null,
  city: null,
  country: null,
  radius: APP_CONFIG.DEFAULT_RADIUS_KM,
  hasPermission: null,
  isLoading: false,
  error: null,

  setLocation: (location) => {
    set({
      latitude: location.latitude,
      longitude: location.longitude,
    });
  },

  setRadius: async (radius) => {
    const clampedRadius = Math.max(
      APP_CONFIG.MIN_RADIUS_KM,
      Math.min(APP_CONFIG.MAX_RADIUS_KM, radius)
    );
    set({ radius: clampedRadius });
    await storage.setItem(STORAGE_KEYS.LOCATION_RADIUS, clampedRadius.toString());
  },

  requestPermission: async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const hasPermission = status === 'granted';
      set({ hasPermission });
      return hasPermission;
    } catch (error) {
      console.error('Location permission error:', error);
      set({ hasPermission: false, error: 'Failed to request location permission' });
      return false;
    }
  },

  getCurrentLocation: async () => {
    const { hasPermission } = get();

    if (hasPermission === false) {
      set({ error: 'Location permission denied' });
      return null;
    }

    if (hasPermission === null) {
      const granted = await get().requestPermission();
      if (!granted) {
        return null;
      }
    }

    set({ isLoading: true, error: null });

    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = location.coords;

      // Try to get city name from reverse geocoding
      let city = null;
      let country = null;

      try {
        const [address] = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (address) {
          city = address.city || address.subregion || address.region;
          country = address.country;
        }
      } catch (geoError) {
        console.warn('Reverse geocoding failed:', geoError);
      }

      set({
        latitude,
        longitude,
        city,
        country,
        isLoading: false,
      });

      return { latitude, longitude };
    } catch (error) {
      console.error('Get location error:', error);
      set({
        isLoading: false,
        error: 'Failed to get current location',
      });
      return null;
    }
  },

  updateLocationOnServer: async () => {
    const { latitude, longitude, city, country } = get();

    if (!latitude || !longitude) {
      return;
    }

    try {
      await apiService.updateLocation({
        latitude,
        longitude,
        city: city || undefined,
        country: country || undefined,
      });
    } catch (error) {
      console.error('Update location on server error:', error);
    }
  },

  loadSavedRadius: async () => {
    try {
      const savedRadius = await storage.getItem(STORAGE_KEYS.LOCATION_RADIUS);
      if (savedRadius) {
        set({ radius: parseInt(savedRadius, 10) });
      }
    } catch (error) {
      console.error('Load saved radius error:', error);
    }
  },
}));
