import React, { useState, useEffect, useCallback } from 'react';
import {
  CloudSun,
  Loader2,
  AlertCircle,
  RefreshCw,
  Compass,
  Sparkles,
  MapPin,
} from 'lucide-react';
import { GeocodingResult, WeatherData, TempUnit, WindUnit } from './types/weather';
import { Navbar } from './components/Navbar';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { HourlyForecastCard } from './components/HourlyForecastCard';
import { DailyForecastCard } from './components/DailyForecastCard';
import { WeatherCharts } from './components/WeatherCharts';
import { PlanningRecommendations } from './components/PlanningRecommendations';
import { WeatherMetricsGrid } from './components/WeatherMetricsGrid';
import { FavoritesDrawer } from './components/FavoritesDrawer';
import {
  DEFAULT_CITIES,
  getFavorites,
  toggleFavoriteCity,
  isCityFavorite,
  getUserPrefs,
  saveUserPrefs,
  addRecentSearch,
} from './utils/storage';

export default function App() {
  const [currentCity, setCurrentCity] = useState<GeocodingResult>(DEFAULT_CITIES[0]);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // User preferences
  const [prefs, setPrefs] = useState(() => getUserPrefs());
  const [favorites, setFavorites] = useState<GeocodingResult[]>(() => getFavorites());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Fetch weather forecast from Open-Meteo
  const fetchWeather = useCallback(async (city: GeocodingResult) => {
    setIsLoading(true);
    setError(null);

    try {
      const url = `/api/weather/forecast?lat=${city.latitude}&lon=${city.longitude}&timezone=${encodeURIComponent(
        city.timezone || 'auto'
      )}`;

      const res = await fetch(url);
      const resText = await res.text();
      let data: WeatherData;
      try {
        data = JSON.parse(resText);
      } catch {
        throw new Error(`Server returned invalid response (${res.status})`);
      }

      if (!res.ok) {
        throw new Error((data as any)?.error || `Failed to fetch weather data (Status ${res.status})`);
      }

      setWeatherData(data);
      addRecentSearch(city);
    } catch (err: any) {
      console.error('Weather fetch error:', err);
      setError(err.message || 'Unable to connect to weather service.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchWeather(currentCity);
  }, [currentCity, fetchWeather]);

  const handleSelectCity = (city: GeocodingResult) => {
    setCurrentCity(city);
  };

  const handleToggleFavorite = () => {
    const updated = toggleFavoriteCity(currentCity);
    setFavorites(updated);
  };

  const handleToggleTempUnit = () => {
    const newUnit: TempUnit = prefs.tempUnit === 'C' ? 'F' : 'C';
    const updated = { ...prefs, tempUnit: newUnit };
    setPrefs(updated);
    saveUserPrefs(updated);
  };

  // Browser Geolocation
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        try {
          // Reverse geocode query
          const res = await fetch(`/api/weather/geocode?name=${lat.toFixed(2)},${lon.toFixed(2)}&count=1`);
          let geoCity: GeocodingResult;

          if (res.ok) {
            const resText = await res.text();
            let data: any = null;
            try { data = JSON.parse(resText); } catch { data = null; }
            if (data && data.results && data.results.length > 0) {
              geoCity = data.results[0];
            } else {
              geoCity = {
                id: Date.now(),
                name: 'My Location',
                latitude: lat,
                longitude: lon,
                country: 'Local Device',
                country_code: '',
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto',
              };
            }
          } else {
            geoCity = {
              id: Date.now(),
              name: 'My Location',
              latitude: lat,
              longitude: lon,
              country: 'Local Device',
              country_code: '',
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto',
            };
          }

          setCurrentCity(geoCity);
        } catch {
          setCurrentCity({
            id: Date.now(),
            name: 'My Location',
            latitude: lat,
            longitude: lon,
            country: 'Local Device',
            country_code: '',
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto',
          });
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        console.error('Geolocation error:', err);
        alert('Could not retrieve your location. Please check browser permissions.');
        setIsLocating(false);
      },
      { timeout: 10000 }
    );
  };

  const isFav = isCityFavorite(currentCity, favorites);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-sky-500 selection:text-white flex flex-col justify-between">
      {/* Top Navigation */}
      <div>
        <Navbar
          tempUnit={prefs.tempUnit}
          onToggleTempUnit={handleToggleTempUnit}
          onLocateMe={handleLocateMe}
          isLocating={isLocating}
          favoritesCount={favorites.length}
          onOpenFavorites={() => setIsDrawerOpen(true)}
          currentCity={currentCity}
        />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* City Search Bar Section */}
          <section id="search-section">
            <SearchBar onSelectCity={handleSelectCity} selectedCity={currentCity} />
          </section>

          {/* Loading State */}
          {isLoading && !weatherData && (
            <div className="py-24 flex flex-col items-center justify-center gap-4 text-slate-400">
              <Loader2 className="w-10 h-10 text-sky-400 animate-spin" />
              <p className="text-sm font-medium">Fetching real-time forecast from Open-Meteo...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-2xl flex flex-col items-center text-center gap-3 text-red-200">
              <AlertCircle className="w-8 h-8 text-red-400" />
              <div>
                <h3 className="font-bold text-base text-white">Weather Data Unavailable</h3>
                <p className="text-xs text-red-300/80 mt-1">{error}</p>
              </div>
              <button
                onClick={() => fetchWeather(currentCity)}
                className="mt-2 flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-white font-semibold text-xs border border-red-500/40 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry Fetching
              </button>
            </div>
          )}

          {/* Weather Content Dashboard */}
          {!isLoading && weatherData && (
            <div className="space-y-6 animate-fade-in">
              {/* 1. Hero Current Weather Card */}
              <section id="current-weather">
                <CurrentWeatherCard
                  city={currentCity}
                  data={weatherData}
                  tempUnit={prefs.tempUnit}
                  windUnit={prefs.windUnit}
                  isFavorite={isFav}
                  onToggleFavorite={handleToggleFavorite}
                />
              </section>

              {/* 2. Planning Recommendations & AI Advisor */}
              <section id="planning-recommendations">
                <PlanningRecommendations city={currentCity} data={weatherData} />
              </section>

              {/* 3. 24-Hour Forecast Strip */}
              {weatherData.hourly && (
                <section id="hourly-forecast">
                  <HourlyForecastCard
                    hourly={weatherData.hourly}
                    tempUnit={prefs.tempUnit}
                    windUnit={prefs.windUnit}
                  />
                </section>
              )}

              {/* 4. 7-Day Forecast Grid */}
              {weatherData.daily && (
                <section id="daily-forecast">
                  <DailyForecastCard daily={weatherData.daily} tempUnit={prefs.tempUnit} />
                </section>
              )}

              {/* 5. Meteorological Charts */}
              {weatherData.hourly && (
                <section id="weather-charts">
                  <WeatherCharts
                    hourly={weatherData.hourly}
                    tempUnit={prefs.tempUnit}
                    windUnit={prefs.windUnit}
                  />
                </section>
              )}

              {/* 6. Extra Meteorological Metrics Grid */}
              <section id="weather-metrics">
                <WeatherMetricsGrid
                  data={weatherData}
                  tempUnit={prefs.tempUnit}
                  windUnit={prefs.windUnit}
                />
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Saved Cities Drawer Modal */}
      <FavoritesDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        favorites={favorites}
        onSelectCity={handleSelectCity}
        onRemoveFavorite={(city) => {
          const updated = toggleFavoriteCity(city);
          setFavorites(updated);
        }}
        currentCity={currentCity}
      />

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-800/80 bg-slate-900/60 py-6 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-sky-400" />
            <span className="font-semibold text-slate-200">Weather Intelligence App</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Powered by Open-Meteo Geocoding & Forecast APIs</span>
            <span>•</span>
            <span>Gemini AI Planning Assistant</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
