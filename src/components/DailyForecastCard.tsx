import React from 'react';
import { Calendar, Umbrella, Sunrise, Sunset, Wind, Sun } from 'lucide-react';
import { DailyForecast, TempUnit } from '../types/weather';
import {
  getWeatherCondition,
  formatTemp,
  formatDayName,
  formatDateShort,
  formatTimeHour,
} from '../utils/weatherUtils';

interface DailyForecastCardProps {
  daily: DailyForecast;
  tempUnit: TempUnit;
}

export const DailyForecastCard: React.FC<DailyForecastCardProps> = ({ daily, tempUnit }) => {
  if (!daily || !daily.time || daily.time.length === 0) return null;

  // Find min and max temp across the 7 days for the visual temperature range bar
  const minOfWeek = Math.min(...daily.temperature_2m_min);
  const maxOfWeek = Math.max(...daily.temperature_2m_max);
  const totalRange = Math.max(1, maxOfWeek - minOfWeek);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
            7-Day Intelligence Forecast
          </h3>
        </div>
        <span className="text-xs text-slate-500">Daily high/low & rainfall probabilities</span>
      </div>

      <div className="space-y-3">
        {daily.time.map((timeStr, idx) => {
          const code = daily.weather_code[idx];
          const maxTemp = daily.temperature_2m_max[idx];
          const minTemp = daily.temperature_2m_min[idx];
          const precipProb = daily.precipitation_probability_max[idx] || 0;
          const precipSum = daily.precipitation_sum[idx] || 0;
          const sunriseIso = daily.sunrise?.[idx];
          const sunsetIso = daily.sunset?.[idx];
          const condition = getWeatherCondition(code, 1);

          // Calculate bar left offset and width percentage
          const leftPercent = Math.max(0, ((minTemp - minOfWeek) / totalRange) * 100);
          const widthPercent = Math.max(8, ((maxTemp - minTemp) / totalRange) * 100);

          return (
            <div
              key={timeStr}
              className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                idx === 0
                  ? 'bg-blue-600/10 border-blue-500/30'
                  : 'bg-slate-950 hover:bg-slate-900/90 border-slate-800/80'
              }`}
            >
              {/* Left Day Name & Condition */}
              <div className="flex items-center gap-3 w-full sm:w-48 shrink-0">
                <div className="w-16">
                  <div className={`font-bold text-sm ${idx === 0 ? 'text-blue-400' : 'text-white'}`}>
                    {formatDayName(timeStr)}
                  </div>
                  <div className="text-[11px] text-slate-500">{formatDateShort(timeStr)}</div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${condition.badgeBg}`}>
                  {condition.label}
                </span>
              </div>

              {/* Rain Probability / Volume */}
              <div className="flex items-center gap-2 text-xs w-28 shrink-0">
                {precipProb > 15 ? (
                  <div className="flex items-center gap-1 text-blue-400 font-medium">
                    <Umbrella className="w-3.5 h-3.5" />
                    <span>{precipProb}%</span>
                    {precipSum > 0 && (
                      <span className="text-[10px] text-slate-500">({precipSum}mm)</span>
                    )}
                  </div>
                ) : (
                  <div className="text-slate-600 text-[11px]">No Rain</div>
                )}
              </div>

              {/* Min/Max Visual Range Bar */}
              <div className="flex items-center gap-3 w-full sm:w-64 shrink-0">
                <span className="text-xs font-bold text-slate-400 w-10 text-right">
                  {formatTemp(minTemp, tempUnit)}
                </span>

                <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden relative border border-slate-800">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-blue-500 via-indigo-400 to-emerald-400"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${widthPercent}%`,
                    }}
                  />
                </div>

                <span className="text-xs font-bold text-white w-10">
                  {formatTemp(maxTemp, tempUnit)}
                </span>
              </div>

              {/* Sunrise / Sunset */}
              {sunriseIso && sunsetIso && (
                <div className="hidden lg:flex items-center gap-3 text-[11px] text-slate-500 shrink-0">
                  <span className="flex items-center gap-1">
                    <Sunrise className="w-3 h-3 text-amber-400" />
                    {formatTimeHour(sunriseIso)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Sunset className="w-3 h-3 text-indigo-400" />
                    {formatTimeHour(sunsetIso)}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
