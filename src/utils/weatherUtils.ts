import { TempUnit, WindUnit } from '../types/weather';

export interface WeatherConditionInfo {
  code: number;
  label: string;
  description: string;
  iconName: 'Sun' | 'Moon' | 'CloudSun' | 'CloudMoon' | 'Cloud' | 'CloudRain' | 'CloudDrizzle' | 'CloudLightning' | 'Snowflake' | 'CloudFog' | 'Wind';
  bgGradient: string;
  badgeBg: string;
  category: 'clear' | 'cloudy' | 'rain' | 'snow' | 'thunder' | 'fog';
}

export const WMO_WEATHER_MAP: Record<number, WeatherConditionInfo> = {
  0: {
    code: 0,
    label: 'Clear Sky',
    description: 'Bright and clear skies with maximum sunlight.',
    iconName: 'Sun',
    bgGradient: 'from-amber-400/20 via-sky-400/10 to-blue-500/20',
    badgeBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/20',
    category: 'clear',
  },
  1: {
    code: 1,
    label: 'Mainly Clear',
    description: 'Mostly clear skies with few passing light clouds.',
    iconName: 'CloudSun',
    bgGradient: 'from-sky-400/20 via-blue-400/10 to-indigo-500/20',
    badgeBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/20',
    category: 'clear',
  },
  2: {
    code: 2,
    label: 'Partly Cloudy',
    description: 'Scattered clouds with intermittent sunny spells.',
    iconName: 'CloudSun',
    bgGradient: 'from-slate-400/20 via-sky-300/10 to-blue-600/20',
    badgeBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-300 border-blue-500/20',
    category: 'cloudy',
  },
  3: {
    code: 3,
    label: 'Overcast',
    description: 'Dense cloud cover blocking direct sunlight.',
    iconName: 'Cloud',
    bgGradient: 'from-slate-500/20 via-gray-400/10 to-slate-700/20',
    badgeBg: 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20',
    category: 'cloudy',
  },
  45: {
    code: 45,
    label: 'Foggy',
    description: 'Mist and fog reducing horizontal visibility.',
    iconName: 'CloudFog',
    bgGradient: 'from-slate-400/20 via-zinc-400/10 to-gray-600/20',
    badgeBg: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-300 border-zinc-500/20',
    category: 'fog',
  },
  48: {
    code: 48,
    label: 'Depositing Rime Fog',
    description: 'Freezing fog depositing ice crystals on surfaces.',
    iconName: 'CloudFog',
    bgGradient: 'from-cyan-500/20 via-slate-400/10 to-blue-700/20',
    badgeBg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border-cyan-500/20',
    category: 'fog',
  },
  51: {
    code: 51,
    label: 'Light Drizzle',
    description: 'Gentle mist-like rain drizzle falling occasionally.',
    iconName: 'CloudDrizzle',
    bgGradient: 'from-blue-400/20 via-cyan-400/10 to-slate-600/20',
    badgeBg: 'bg-blue-400/10 text-blue-600 dark:text-blue-300 border-blue-400/20',
    category: 'rain',
  },
  53: {
    code: 53,
    label: 'Moderate Drizzle',
    description: 'Steady fine rainfall with overcast surroundings.',
    iconName: 'CloudDrizzle',
    bgGradient: 'from-blue-500/20 via-sky-500/10 to-slate-700/20',
    badgeBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-300 border-blue-500/20',
    category: 'rain',
  },
  55: {
    code: 55,
    label: 'Dense Drizzle',
    description: 'Heavy drizzle creating wet roads and slick surfaces.',
    iconName: 'CloudDrizzle',
    bgGradient: 'from-blue-600/20 via-slate-500/10 to-indigo-800/20',
    badgeBg: 'bg-blue-600/10 text-blue-700 dark:text-blue-300 border-blue-600/20',
    category: 'rain',
  },
  56: {
    code: 56,
    label: 'Freezing Drizzle',
    description: 'Light freezing drizzle creating slippery ice patches.',
    iconName: 'CloudDrizzle',
    bgGradient: 'from-teal-400/20 via-cyan-500/10 to-blue-800/20',
    badgeBg: 'bg-teal-500/10 text-teal-600 dark:text-teal-300 border-teal-500/20',
    category: 'rain',
  },
  57: {
    code: 57,
    label: 'Dense Freezing Drizzle',
    description: 'Heavy freezing drizzle coating roads in black ice.',
    iconName: 'CloudDrizzle',
    bgGradient: 'from-teal-500/20 via-blue-600/10 to-indigo-900/20',
    badgeBg: 'bg-teal-600/10 text-teal-700 dark:text-teal-300 border-teal-600/20',
    category: 'rain',
  },
  61: {
    code: 61,
    label: 'Slight Rain',
    description: 'Light rain showers with damp surroundings.',
    iconName: 'CloudRain',
    bgGradient: 'from-blue-500/20 via-indigo-400/10 to-slate-700/20',
    badgeBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-300 border-blue-500/20',
    category: 'rain',
  },
  63: {
    code: 63,
    label: 'Moderate Rain',
    description: 'Steady rain showers requiring an umbrella.',
    iconName: 'CloudRain',
    bgGradient: 'from-blue-600/20 via-slate-600/10 to-indigo-800/20',
    badgeBg: 'bg-blue-600/10 text-blue-600 dark:text-blue-300 border-blue-600/20',
    category: 'rain',
  },
  65: {
    code: 65,
    label: 'Heavy Rain',
    description: 'Heavy downpour with localized water buildup.',
    iconName: 'CloudRain',
    bgGradient: 'from-blue-700/25 via-slate-700/15 to-gray-900/30',
    badgeBg: 'bg-blue-700/10 text-blue-700 dark:text-blue-300 border-blue-700/20',
    category: 'rain',
  },
  66: {
    code: 66,
    label: 'Freezing Rain',
    description: 'Rain freezing instantly upon contacting ground.',
    iconName: 'CloudRain',
    bgGradient: 'from-cyan-600/25 via-blue-700/15 to-slate-900/30',
    badgeBg: 'bg-cyan-600/10 text-cyan-700 dark:text-cyan-300 border-cyan-600/20',
    category: 'rain',
  },
  67: {
    code: 67,
    label: 'Heavy Freezing Rain',
    description: 'Severe freezing rain causing dangerous icy road conditions.',
    iconName: 'CloudRain',
    bgGradient: 'from-cyan-700/25 via-blue-800/15 to-slate-950/30',
    badgeBg: 'bg-cyan-700/10 text-cyan-700 dark:text-cyan-300 border-cyan-700/20',
    category: 'rain',
  },
  71: {
    code: 71,
    label: 'Slight Snow Fall',
    description: 'Gentle snowflakes floating down light cloud cover.',
    iconName: 'Snowflake',
    bgGradient: 'from-indigo-300/20 via-sky-300/10 to-slate-600/20',
    badgeBg: 'bg-indigo-400/10 text-indigo-600 dark:text-indigo-300 border-indigo-400/20',
    category: 'snow',
  },
  73: {
    code: 73,
    label: 'Moderate Snow Fall',
    description: 'Steady snowfall accumulating on cold ground.',
    iconName: 'Snowflake',
    bgGradient: 'from-sky-300/25 via-indigo-400/15 to-blue-700/20',
    badgeBg: 'bg-sky-400/10 text-sky-600 dark:text-sky-300 border-sky-400/20',
    category: 'snow',
  },
  75: {
    code: 75,
    label: 'Heavy Snow Fall',
    description: 'Intense snow storm with reduced winter visibility.',
    iconName: 'Snowflake',
    bgGradient: 'from-blue-300/30 via-indigo-500/20 to-slate-800/30',
    badgeBg: 'bg-blue-400/10 text-blue-700 dark:text-blue-300 border-blue-400/20',
    category: 'snow',
  },
  77: {
    code: 77,
    label: 'Snow Grains',
    description: 'Tiny white frozen ice grains falling softly.',
    iconName: 'Snowflake',
    bgGradient: 'from-sky-200/20 via-slate-400/10 to-indigo-600/20',
    badgeBg: 'bg-sky-300/10 text-sky-600 dark:text-sky-300 border-sky-300/20',
    category: 'snow',
  },
  80: {
    code: 80,
    label: 'Slight Rain Showers',
    description: 'Brief passing rain showers followed by sun.',
    iconName: 'CloudRain',
    bgGradient: 'from-blue-400/20 via-sky-400/10 to-indigo-600/20',
    badgeBg: 'bg-blue-400/10 text-blue-600 dark:text-blue-300 border-blue-400/20',
    category: 'rain',
  },
  81: {
    code: 81,
    label: 'Moderate Rain Showers',
    description: 'Frequent rain showers with intermittent clearing.',
    iconName: 'CloudRain',
    bgGradient: 'from-blue-500/20 via-indigo-500/10 to-slate-700/20',
    badgeBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-300 border-blue-500/20',
    category: 'rain',
  },
  82: {
    code: 82,
    label: 'Violent Rain Showers',
    description: 'Torrential rain bursts with gusty winds.',
    iconName: 'CloudRain',
    bgGradient: 'from-blue-700/30 via-slate-800/20 to-gray-950/40',
    badgeBg: 'bg-blue-800/10 text-blue-800 dark:text-blue-200 border-blue-800/20',
    category: 'rain',
  },
  85: {
    code: 85,
    label: 'Slight Snow Showers',
    description: 'Passing flurry snow showers.',
    iconName: 'Snowflake',
    bgGradient: 'from-sky-300/20 via-blue-400/10 to-indigo-700/20',
    badgeBg: 'bg-sky-400/10 text-sky-600 dark:text-sky-300 border-sky-400/20',
    category: 'snow',
  },
  86: {
    code: 86,
    label: 'Heavy Snow Showers',
    description: 'Heavy snow flurries with rapid snow buildup.',
    iconName: 'Snowflake',
    bgGradient: 'from-sky-400/25 via-indigo-600/15 to-slate-900/30',
    badgeBg: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20',
    category: 'snow',
  },
  95: {
    code: 95,
    label: 'Thunderstorm',
    description: 'Lightning strikes with thunder and rain bursts.',
    iconName: 'CloudLightning',
    bgGradient: 'from-amber-500/20 via-purple-600/20 to-slate-900/35',
    badgeBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/20',
    category: 'thunder',
  },
  96: {
    code: 96,
    label: 'Thunderstorm & Light Hail',
    description: 'Thunderstorm accompanied by small hail pellets.',
    iconName: 'CloudLightning',
    bgGradient: 'from-purple-600/25 via-slate-700/20 to-indigo-950/40',
    badgeBg: 'bg-purple-600/10 text-purple-700 dark:text-purple-300 border-purple-600/20',
    category: 'thunder',
  },
  99: {
    code: 99,
    label: 'Thunderstorm & Heavy Hail',
    description: 'Severe thunderstorm with damaging hail and gusty winds.',
    iconName: 'CloudLightning',
    bgGradient: 'from-purple-700/30 via-red-900/20 to-black/50',
    badgeBg: 'bg-purple-700/10 text-purple-800 dark:text-purple-200 border-purple-700/20',
    category: 'thunder',
  },
};

export function getWeatherCondition(code: number, isDay = 1): WeatherConditionInfo {
  const info = WMO_WEATHER_MAP[code] || {
    code,
    label: 'Variable Weather',
    description: 'Current local weather conditions.',
    iconName: isDay ? 'Sun' : 'Moon',
    bgGradient: 'from-sky-400/20 via-blue-400/10 to-indigo-500/20',
    badgeBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/20',
    category: 'clear',
  };

  if (!isDay && (info.code === 0 || info.code === 1)) {
    return {
      ...info,
      iconName: info.code === 0 ? 'Moon' : 'CloudMoon',
      bgGradient: 'from-indigo-950/30 via-slate-900/20 to-blue-950/30',
    };
  }

  return info;
}

export function formatTemp(celsius: number, unit: TempUnit): string {
  if (unit === 'F') {
    const fahrenheit = (celsius * 9) / 5 + 32;
    return `${Math.round(fahrenheit)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

export function convertTempNum(celsius: number, unit: TempUnit): number {
  if (unit === 'F') {
    return Math.round(((celsius * 9) / 5 + 32) * 10) / 10;
  }
  return Math.round(celsius * 10) / 10;
}

export function formatWind(kmh: number, unit: WindUnit): string {
  if (unit === 'mph') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  if (unit === 'ms') {
    return `${(kmh / 3.6).toFixed(1)} m/s`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function getWindDirection(deg: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
}

export function getUvCategory(uv: number): { label: string; colorClass: string } {
  if (uv <= 2) return { label: 'Low', colorClass: 'text-emerald-500 bg-emerald-500/10' };
  if (uv <= 5) return { label: 'Moderate', colorClass: 'text-amber-500 bg-amber-500/10' };
  if (uv <= 7) return { label: 'High', colorClass: 'text-orange-500 bg-orange-500/10' };
  if (uv <= 10) return { label: 'Very High', colorClass: 'text-red-500 bg-red-500/10' };
  return { label: 'Extreme', colorClass: 'text-purple-500 bg-purple-500/10' };
}

export function getCountryFlagEmoji(countryCode?: string): string {
  if (!countryCode || countryCode.length !== 2) return '🌐';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export function formatDayName(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return 'Today';
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatTimeHour(isoStr: string): string {
  const date = new Date(isoStr);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}
