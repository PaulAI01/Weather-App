import React from 'react';
import {
  Eye,
  Gauge,
  Droplets,
  Cloud,
  Wind,
  Sunrise,
  Sunset,
  ThermometerSnowflake,
} from 'lucide-react';
import { WeatherData, TempUnit, WindUnit } from '../types/weather';
import { formatTemp, formatWind, formatTimeHour } from '../utils/weatherUtils';

interface WeatherMetricsGridProps {
  data: WeatherData;
  tempUnit: TempUnit;
  windUnit: WindUnit;
}

export const WeatherMetricsGrid: React.FC<WeatherMetricsGridProps> = ({
  data,
  tempUnit,
  windUnit,
}) => {
  const current = data.current;
  const daily = data.daily;

  // Dew point approximation if not directly in current
  const dewPoint = data.hourly?.dew_point_2m?.[0] ?? current.temperature_2m - (100 - current.relative_humidity_2m) / 5;
  const visibilityMeters = data.hourly?.visibility?.[0] ?? 10000;
  const visibilityKm = (visibilityMeters / 1000).toFixed(1);

  const sunriseIso = daily?.sunrise?.[0];
  const sunsetIso = daily?.sunset?.[0];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
        Detailed Meteorological Metrics
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Dew Point */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <ThermometerSnowflake className="w-4 h-4 text-blue-400" />
            <span>Dew Point</span>
          </div>
          <div className="mt-2 text-lg font-bold text-white">
            {formatTemp(dewPoint, tempUnit)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Comfort indicator</div>
        </div>

        {/* Visibility */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <Eye className="w-4 h-4 text-emerald-400" />
            <span>Visibility</span>
          </div>
          <div className="mt-2 text-lg font-bold text-white">{visibilityKm} km</div>
          <div className="text-[10px] text-slate-500 mt-1">
            {Number(visibilityKm) >= 10 ? 'Clear horizon' : 'Reduced sight'}
          </div>
        </div>

        {/* Cloud Cover */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <Cloud className="w-4 h-4 text-indigo-400" />
            <span>Cloud Cover</span>
          </div>
          <div className="mt-2 text-lg font-bold text-white">{current.cloud_cover}%</div>
          <div className="text-[10px] text-slate-500 mt-1">
            {current.cloud_cover > 75 ? 'Overcast' : current.cloud_cover > 25 ? 'Partly cloudy' : 'Clear sky'}
          </div>
        </div>

        {/* Wind Gusts */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <Wind className="w-4 h-4 text-purple-400" />
            <span>Wind Gusts</span>
          </div>
          <div className="mt-2 text-lg font-bold text-white">
            {formatWind(current.wind_gusts_10m || current.wind_speed_10m, windUnit)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Peak velocity</div>
        </div>

        {/* Sunrise */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <Sunrise className="w-4 h-4 text-amber-400" />
            <span>Sunrise</span>
          </div>
          <div className="mt-2 text-base font-bold text-amber-300">
            {sunriseIso ? formatTimeHour(sunriseIso) : '06:00 AM'}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Dawn transition</div>
        </div>

        {/* Sunset */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <Sunset className="w-4 h-4 text-orange-400" />
            <span>Sunset</span>
          </div>
          <div className="mt-2 text-base font-bold text-orange-300">
            {sunsetIso ? formatTimeHour(sunsetIso) : '07:30 PM'}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Dusk transition</div>
        </div>
      </div>
    </div>
  );
};
