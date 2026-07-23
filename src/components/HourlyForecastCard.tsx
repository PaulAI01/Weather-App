import React from 'react';
import { Clock, Umbrella, Wind } from 'lucide-react';
import { HourlyForecast, TempUnit, WindUnit } from '../types/weather';
import {
  getWeatherCondition,
  formatTemp,
  formatWind,
  formatTimeHour,
} from '../utils/weatherUtils';

interface HourlyForecastCardProps {
  hourly: HourlyForecast;
  tempUnit: TempUnit;
  windUnit: WindUnit;
}

export const HourlyForecastCard: React.FC<HourlyForecastCardProps> = ({
  hourly,
  tempUnit,
  windUnit,
}) => {
  if (!hourly || !hourly.time || hourly.time.length === 0) return null;

  // Next 24 hours slice
  const times = hourly.time.slice(0, 24);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
            24-Hour Forecast
          </h3>
        </div>
        <span className="text-xs text-slate-500">Hourly weather trend</span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-3 pt-1 no-scrollbar scroll-smooth">
        {times.map((timeStr, idx) => {
          const temp = hourly.temperature_2m[idx];
          const code = hourly.weather_code[idx];
          const isDay = hourly.is_day?.[idx] ?? 1;
          const pop = hourly.precipitation_probability[idx] || 0;
          const windSpeed = hourly.wind_speed_10m[idx];
          const condition = getWeatherCondition(code, isDay);

          return (
            <div
              key={timeStr}
              className={`flex-shrink-0 w-24 p-3.5 rounded-2xl border transition-all hover:scale-105 flex flex-col items-center justify-between text-center gap-2 ${
                idx === 0
                  ? 'bg-blue-600/10 border-blue-500/30 shadow-lg shadow-blue-500/10'
                  : 'bg-slate-950 hover:bg-slate-900 border-slate-800'
              }`}
            >
              {/* Time */}
              <div className={`text-xs font-semibold ${idx === 0 ? 'text-blue-400' : 'text-slate-400'}`}>
                {idx === 0 ? 'Now' : formatTimeHour(timeStr)}
              </div>

              {/* Rain Probability Pill */}
              {pop > 10 ? (
                <div className="inline-flex items-center gap-0.5 text-[10px] font-bold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded-full">
                  <Umbrella className="w-2.5 h-2.5" />
                  {pop}%
                </div>
              ) : (
                <div className="h-4" />
              )}

              {/* Weather Category Label */}
              <div className="p-1 px-2 rounded-full bg-slate-900 border border-slate-800/80">
                <span className="text-[11px] font-medium text-slate-300">
                  {condition.label.split(' ')[0]}
                </span>
              </div>

              {/* Temp */}
              <div className="text-base font-bold text-white">
                {formatTemp(temp, tempUnit)}
              </div>

              {/* Wind Speed */}
              <div className="text-[10px] text-slate-500 flex items-center gap-1">
                <Wind className="w-2.5 h-2.5 text-slate-500" />
                {formatWind(windSpeed, windUnit).split(' ')[0]}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
