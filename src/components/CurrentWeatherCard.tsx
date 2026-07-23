import React from 'react';
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  Snowflake,
  CloudFog,
  Wind,
  Droplets,
  Gauge,
  Eye,
  ArrowUp,
  ArrowDown,
  Bookmark,
  BookmarkCheck,
  Compass,
  Zap,
} from 'lucide-react';
import { GeocodingResult, WeatherData, TempUnit, WindUnit } from '../types/weather';
import {
  getWeatherCondition,
  formatTemp,
  formatWind,
  getWindDirection,
  getUvCategory,
  getCountryFlagEmoji,
} from '../utils/weatherUtils';

interface CurrentWeatherCardProps {
  city: GeocodingResult;
  data: WeatherData;
  tempUnit: TempUnit;
  windUnit: WindUnit;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  city,
  data,
  tempUnit,
  windUnit,
  isFavorite,
  onToggleFavorite,
}) => {
  const current = data.current;
  const daily = data.daily;
  const condition = getWeatherCondition(current.weather_code, current.is_day);
  const uvCat = getUvCategory(current.uv_index);

  const highTempToday = daily?.temperature_2m_max?.[0] ?? current.temperature_2m;
  const lowTempToday = daily?.temperature_2m_min?.[0] ?? current.temperature_2m;

  // Format today's date
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 sm:p-8 shadow-2xl flex flex-col justify-between text-white">
      {/* Decorative Glow Orb */}
      <div className="absolute -right-20 -top-20 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header: Subtitle, City, Date, Favorite */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <p className="text-blue-100 text-xs font-semibold uppercase tracking-widest">
            CURRENT WEATHER
          </p>
          <div className="flex items-center gap-2.5 mt-1">
            <span className="text-2xl">{getCountryFlagEmoji(city.country_code)}</span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {city.name}
            </h2>
          </div>
          <p className="text-blue-200 text-xs sm:text-sm opacity-90 mt-1 font-medium">
            {todayStr} • {[city.admin1, city.country].filter(Boolean).join(', ')}
          </p>
        </div>

        <button
          onClick={onToggleFavorite}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
            isFavorite
              ? 'bg-amber-400/20 text-amber-200 border-amber-300/40 hover:bg-amber-400/30'
              : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
          }`}
        >
          {isFavorite ? (
            <>
              <BookmarkCheck className="w-4 h-4 text-amber-300 fill-amber-300" />
              <span>Saved</span>
            </>
          ) : (
            <>
              <Bookmark className="w-4 h-4 text-blue-100" />
              <span>Save City</span>
            </>
          )}
        </button>
      </div>

      {/* Hero Temperature & Condition Display */}
      <div className="relative z-10 my-8 flex flex-col items-center justify-center text-center">
        <div className="text-[90px] sm:text-[120px] font-thin leading-none text-white flex items-start justify-center">
          <span>{Math.round(current.temperature_2m)}</span>
          <span className="text-4xl sm:text-6xl mt-2 sm:mt-4 font-light opacity-70">
            °{tempUnit}
          </span>
        </div>

        <p className="text-xl sm:text-2xl text-blue-100 font-medium tracking-wide mt-2 uppercase">
          {condition.label}
        </p>

        <div className="flex items-center gap-3 text-xs sm:text-sm text-blue-200 mt-2">
          <span className="flex items-center gap-1">
            <ArrowUp className="w-3.5 h-3.5 text-emerald-300" />
            High: {formatTemp(highTempToday, tempUnit)}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <ArrowDown className="w-3.5 h-3.5 text-sky-300" />
            Low: {formatTemp(lowTempToday, tempUnit)}
          </span>
        </div>
      </div>

      {/* Metrics Row at Bottom */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/20 pt-6">
        <div>
          <p className="text-[11px] text-blue-200 uppercase tracking-widest font-medium">
            Wind Speed
          </p>
          <p className="text-lg sm:text-xl font-semibold text-white mt-1">
            {formatWind(current.wind_speed_10m, windUnit)}{' '}
            <span className="text-xs font-normal opacity-80">
              {getWindDirection(current.wind_direction_10m)}
            </span>
          </p>
        </div>

        <div>
          <p className="text-[11px] text-blue-200 uppercase tracking-widest font-medium">
            Humidity
          </p>
          <p className="text-lg sm:text-xl font-semibold text-white mt-1">
            {current.relative_humidity_2m}%
          </p>
        </div>

        <div>
          <p className="text-[11px] text-blue-200 uppercase tracking-widest font-medium">
            UV Index
          </p>
          <p className="text-lg sm:text-xl font-semibold text-white mt-1">
            {current.uv_index.toFixed(1)}{' '}
            <span className="text-xs font-normal text-amber-300">({uvCat.label})</span>
          </p>
        </div>

        <div>
          <p className="text-[11px] text-blue-200 uppercase tracking-widest font-medium">
            Feels Like
          </p>
          <p className="text-lg sm:text-xl font-semibold text-white mt-1">
            {formatTemp(current.apparent_temperature, tempUnit)}
          </p>
        </div>
      </div>
    </div>
  );
};
