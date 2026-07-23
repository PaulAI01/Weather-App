import { GeocodingResult, TempUnit, WindUnit } from '../types/weather';

const FAVORITES_KEY = 'weather_app_favorites_v1';
const RECENT_KEY = 'weather_app_recent_v1';
const PREFS_KEY = 'weather_app_prefs_v1';

export const DEFAULT_CITIES: GeocodingResult[] = [
  {
    id: 1,
    name: 'New York',
    latitude: 40.7128,
    longitude: -74.006,
    country: 'United States',
    country_code: 'US',
    admin1: 'New York',
    timezone: 'America/New_York',
  },
  {
    id: 2,
    name: 'London',
    latitude: 51.5074,
    longitude: -0.1278,
    country: 'United Kingdom',
    country_code: 'GB',
    admin1: 'England',
    timezone: 'Europe/London',
  },
  {
    id: 3,
    name: 'Tokyo',
    latitude: 35.6762,
    longitude: 139.6503,
    country: 'Japan',
    country_code: 'JP',
    admin1: 'Tokyo',
    timezone: 'Asia/Tokyo',
  },
  {
    id: 4,
    name: 'Paris',
    latitude: 48.8566,
    longitude: 2.3522,
    country: 'France',
    country_code: 'FR',
    admin1: 'Île-de-France',
    timezone: 'Europe/Paris',
  },
  {
    id: 5,
    name: 'Sydney',
    latitude: -33.8688,
    longitude: 151.2093,
    country: 'Australia',
    country_code: 'AU',
    admin1: 'New South Wales',
    timezone: 'Australia/Sydney',
  },
  {
    id: 6,
    name: 'Dubai',
    latitude: 25.2048,
    longitude: 55.2708,
    country: 'United Arab Emirates',
    country_code: 'AE',
    admin1: 'Dubai',
    timezone: 'Asia/Dubai',
  },
  {
    id: 7,
    name: 'San Francisco',
    latitude: 37.7749,
    longitude: -122.4194,
    country: 'United States',
    country_code: 'US',
    admin1: 'California',
    timezone: 'America/Los_Angeles',
  },
];

export function getFavorites(): GeocodingResult[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return DEFAULT_CITIES.slice(0, 4);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CITIES.slice(0, 4);
  } catch (err) {
    console.error('Failed to parse favorites:', err);
    return DEFAULT_CITIES.slice(0, 4);
  }
}

export function saveFavorites(favorites: GeocodingResult[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch (err) {
    console.error('Failed to save favorites:', err);
  }
}

export function toggleFavoriteCity(city: GeocodingResult): GeocodingResult[] {
  const current = getFavorites();
  const exists = current.some((c) => c.latitude === city.latitude && c.longitude === city.longitude);
  let updated: GeocodingResult[];
  if (exists) {
    updated = current.filter((c) => !(c.latitude === city.latitude && c.longitude === city.longitude));
  } else {
    updated = [city, ...current].slice(0, 15);
  }
  saveFavorites(updated);
  return updated;
}

export function isCityFavorite(city: GeocodingResult, favorites: GeocodingResult[]): boolean {
  return favorites.some((c) => c.latitude === city.latitude && c.longitude === city.longitude);
}

export function getRecentSearches(): GeocodingResult[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return DEFAULT_CITIES.slice(0, 5);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addRecentSearch(city: GeocodingResult): void {
  try {
    const recent = getRecentSearches();
    const filtered = recent.filter((c) => !(c.latitude === city.latitude && c.longitude === city.longitude));
    const updated = [city, ...filtered].slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save recent search:', err);
  }
}

export interface UserPrefs {
  tempUnit: TempUnit;
  windUnit: WindUnit;
  theme: 'dark' | 'light' | 'system';
}

export function getUserPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { tempUnit: 'C', windUnit: 'kmh', theme: 'dark' };
}

export function saveUserPrefs(prefs: UserPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch (err) {
    console.error('Failed to save user prefs:', err);
  }
}
