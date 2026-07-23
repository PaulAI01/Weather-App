import React, { useState } from 'react';
import {
  Sparkles,
  Footprints,
  Bike,
  Utensils,
  Shirt,
  ShieldAlert,
  Shirt as ClothingIcon,
  Sun,
  Clock,
  CalendarCheck,
  CheckCircle2,
  AlertTriangle,
  Send,
  Loader2,
  Bot,
  Lightbulb,
} from 'lucide-react';
import { GeocodingResult, WeatherData, PlanningSummary } from '../types/weather';
import { calculatePlanningSummary } from '../utils/planningEngine';
import { getWeatherCondition } from '../utils/weatherUtils';

interface PlanningRecommendationsProps {
  city: GeocodingResult;
  data: WeatherData;
}

export const PlanningRecommendations: React.FC<PlanningRecommendationsProps> = ({ city, data }) => {
  const summary: PlanningSummary = calculatePlanningSummary(data);
  const [customPlan, setCustomPlan] = useState('');
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleGenerateAiPlanner = async (planText?: string) => {
    setIsLoadingAi(true);
    setAiError(null);

    const activityContext = planText || customPlan;
    const current = data.current;
    const daily = data.daily;
    const condition = getWeatherCondition(current.weather_code, current.is_day);

    try {
      const res = await fetch('/api/ai-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: city.name,
          current: {
            temperature_2m: current.temperature_2m,
            apparent_temperature: current.apparent_temperature,
            wind_speed_10m: current.wind_speed_10m,
            relative_humidity_2m: current.relative_humidity_2m,
            uv_index: current.uv_index,
            weatherCodeDesc: condition.label,
          },
          daily: daily.time.slice(0, 7).map((t, idx) => ({
            date: t,
            tempMax: daily.temperature_2m_max[idx],
            tempMin: daily.temperature_2m_min[idx],
            precipProb: daily.precipitation_probability_max[idx] || 0,
            precipSum: daily.precipitation_sum[idx] || 0,
          })),
          activityContext,
        }),
      });

      const responseText = await res.text();
      let resData: any = {};
      try {
        resData = JSON.parse(responseText);
      } catch (jsonErr) {
        throw new Error(`Server returned invalid response (${res.status})`);
      }

      if (!res.ok) {
        throw new Error(resData.error || `AI generation failed (Status ${res.status})`);
      }

      if (resData.recommendation) {
        setAiAdvice(resData.recommendation);
      } else {
        throw new Error('No recommendation received from server.');
      }
    } catch (err: any) {
      console.error('AI Planner error:', err);
      setAiError(err.message || 'AI planning services unavailable right now.');
    } finally {
      setIsLoadingAi(false);
    }
  };

  const renderActivityIcon = (iconName: string) => {
    switch (iconName) {
      case 'Footprints':
        return <Footprints className="w-5 h-5 text-sky-400" />;
      case 'Bike':
        return <Bike className="w-5 h-5 text-indigo-400" />;
      case 'Utensils':
        return <Utensils className="w-5 h-5 text-amber-400" />;
      case 'Shirt':
        return <Shirt className="w-5 h-5 text-emerald-400" />;
      default:
        return <Lightbulb className="w-5 h-5 text-sky-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-lg text-white tracking-tight">
              Smart Planning & Activity Recommendations
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated weather intelligence analysis for clothing, activities, and optimal outdoor windows.
          </p>
        </div>

        {/* AI Quick Button */}
        <button
          onClick={() => handleGenerateAiPlanner()}
          disabled={isLoadingAi}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50 shrink-0"
        >
          {isLoadingAi ? (
            <Loader2 className="w-4 h-4 animate-spin text-white" />
          ) : (
            <Bot className="w-4 h-4 text-blue-200" />
          )}
          <span>{isLoadingAi ? 'Consulting Gemini AI...' : 'Ask AI Planner'}</span>
        </button>
      </div>

      {/* Critical Weather Alerts if any */}
      {summary.alerts.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4" /> Weather Alerts & Advisories
          </div>
          {summary.alerts.map((alert, i) => (
            <div key={i} className="text-xs text-red-200 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
              <span>{alert}</span>
            </div>
          ))}
        </div>
      )}

      {/* Grid 1: Key Highlights (Clothing, Best Hours, Best Day) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Clothing Strategy */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <ClothingIcon className="w-4 h-4" /> Clothing Strategy
            </div>
            <p className="text-sm font-medium text-white leading-relaxed">
              {summary.clothingAdvice}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800">
            <div className="text-[11px] text-slate-500 font-medium mb-1.5">Recommended Gear:</div>
            <div className="flex flex-wrap gap-1.5">
              {summary.gearChecklist.map((item, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Best Outdoor Hours */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Clock className="w-4 h-4" /> Ideal Outdoor Window Today
            </div>
            <div className="text-2xl font-bold text-amber-300 tracking-tight">
              {summary.bestOutdoorHours}
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Calculated for minimal precipitation probability and comfortable temperatures.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-amber-200">
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span>{summary.uvAdvice}</span>
            </div>
          </div>
        </div>

        {/* Best Day This Week */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <CalendarCheck className="w-4 h-4" /> Best Day This Week
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{summary.bestDayThisWeek.dayName}</span>
              <span className="text-sm font-semibold text-emerald-400">({summary.bestDayThisWeek.tempMax}°C)</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">{summary.bestDayThisWeek.reason}</p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800">
            <span className="text-[11px] text-slate-500">
              Ideal for outdoor travel, events, washing clothes, or sports.
            </span>
          </div>
        </div>
      </div>

      {/* Grid 2: Activity Feasibility Ratings */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-6">
          Upcoming Activity Insights
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {summary.activities.map((act) => {
            const isIdeal = act.status === 'ideal';
            const isMod = act.status === 'moderate';

            return (
              <div
                key={act.name}
                className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                        {renderActivityIcon(act.iconName)}
                      </div>
                      <span className="font-semibold text-sm text-white">{act.name}</span>
                    </div>
                  </div>

                  {/* Score Progress Bar */}
                  <div className="flex items-center justify-between text-xs my-2">
                    <span
                      className={`font-bold uppercase text-[10px] ${
                        isIdeal
                          ? 'text-emerald-400'
                          : isMod
                          ? 'text-amber-400'
                          : 'text-red-400'
                      }`}
                    >
                      {act.status}
                    </span>
                    <span className="font-mono text-slate-400 text-xs">{act.score}/100</span>
                  </div>

                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full ${
                        isIdeal ? 'bg-emerald-400' : isMod ? 'bg-amber-400' : 'bg-red-400'
                      }`}
                      style={{ width: `${act.score}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-400 mt-3">{act.description}</p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-500">
                  💡 {act.tips}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Custom Planner Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-3 text-blue-400">
          <Bot className="w-5 h-5" />
          <h4 className="font-semibold text-sm uppercase tracking-wider text-slate-200">
            Custom Plan Assistant (Gemini AI)
          </h4>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          Type your specific outdoor plan, trip, or concern (e.g. "Morning 5k run at 7 AM", "Outdoor BBQ with 15 guests") for bespoke AI weather advice.
        </p>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={customPlan}
            onChange={(e) => setCustomPlan(e.target.value)}
            placeholder="E.g., Outdoor wedding event this Saturday afternoon..."
            className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-full text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={() => handleGenerateAiPlanner()}
            disabled={isLoadingAi || !customPlan.trim()}
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors disabled:opacity-50"
          >
            {isLoadingAi ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Send className="w-4 h-4 text-blue-200" />
            )}
            <span>Analyze My Plan</span>
          </button>
        </div>

        {/* AI Error Display */}
        {aiError && (
          <div className="mt-3 text-xs text-red-400 bg-red-500/10 p-3 rounded-2xl border border-red-500/20">
            {aiError}
          </div>
        )}

        {/* AI Output Display Card */}
        {aiAdvice && (
          <div className="mt-4 p-5 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <span className="font-bold text-blue-400 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" /> AI Weather Planning Analysis
              </span>
              <span className="text-[10px] text-slate-500">Gemini 3.6 Flash</span>
            </div>
            {aiAdvice}
          </div>
        )}
      </div>
    </div>
  );
};
