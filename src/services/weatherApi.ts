import { WeatherData, GeocodingResult } from '../types/weather';

/**
 * Safely parses response as JSON, throwing a descriptive error if the response is HTML or invalid JSON
 */
async function parseJsonResponse<T>(res: Response, endpointName: string): Promise<T> {
  const text = await res.text();
  const trimmed = text.trim();

  if (trimmed.startsWith('<') || trimmed.toLowerCase().startsWith('<!doctype')) {
    throw new Error(`Endpoint ${endpointName} returned HTML instead of JSON`);
  }

  try {
    const data = JSON.parse(trimmed);
    if (!res.ok) {
      throw new Error((data && data.error) || `${endpointName} request failed with status ${res.status}`);
    }
    return data as T;
  } catch (err: any) {
    if (err.message && !err.message.includes('JSON')) {
      throw err;
    }
    throw new Error(`Invalid JSON response from ${endpointName}`);
  }
}

/**
 * Fetches weather forecast data.
 * Tries the server API endpoint (/api/weather/forecast) first.
 * If server API fails or returns HTML (e.g. static hosting on Cloudflare Pages or client-only environments),
 * falls back directly to the Open-Meteo public API from the browser.
 */
export async function fetchWeatherForecast(lat: number, lon: number, timezone?: string): Promise<WeatherData> {
  const tz = timezone || 'auto';
  const serverUrl = `/api/weather/forecast?lat=${lat}&lon=${lon}&timezone=${encodeURIComponent(tz)}`;

  try {
    const res = await fetch(serverUrl);
    return await parseJsonResponse<WeatherData>(res, 'server forecast');
  } catch (serverErr) {
    console.warn('Server forecast API failed or unavailable, falling back to direct Open-Meteo client call:', serverErr);

    // Direct client fallback to Open-Meteo API
    const directUrl = new URL('https://api.open-meteo.com/v1/forecast');
    directUrl.searchParams.set('latitude', lat.toString());
    directUrl.searchParams.set('longitude', lon.toString());
    directUrl.searchParams.set('timezone', tz);
    directUrl.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index'
    );
    directUrl.searchParams.set(
      'hourly',
      'temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,uv_index,is_day'
    );
    directUrl.searchParams.set(
      'daily',
      'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant'
    );

    const directRes = await fetch(directUrl.toString());
    return await parseJsonResponse<WeatherData>(directRes, 'Open-Meteo API');
  }
}

/**
 * Searches geocoding locations.
 * Tries server endpoint first, then direct Open-Meteo Geocoding API as fallback.
 */
export async function fetchGeocoding(name: string, count = 10): Promise<GeocodingResult[]> {
  if (!name.trim()) return [];

  const serverUrl = `/api/weather/geocode?name=${encodeURIComponent(name.trim())}&count=${count}`;

  try {
    const res = await fetch(serverUrl);
    const data = await parseJsonResponse<{ results?: GeocodingResult[] }>(res, 'server geocode');
    return data.results || [];
  } catch (serverErr) {
    console.warn('Server geocoding API failed or unavailable, falling back to direct Open-Meteo client call:', serverErr);

    const directUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name.trim())}&count=${count}&language=en&format=json`;
    const directRes = await fetch(directUrl);
    const data = await parseJsonResponse<{ results?: GeocodingResult[] }>(directRes, 'Open-Meteo Geocode API');
    return data.results || [];
  }
}

/**
 * Generates rule-based planning advice client-side as fallback when AI backend is unavailable or running on static hosting like Cloudflare Pages.
 */
export function generateClientPlanningAdvice(city?: string, current?: any, daily?: any[], activityContext?: string): string {
  const location = city || 'your location';
  const temp = current?.temperature_2m ?? 20;
  const precip = daily?.[0]?.precipProb ?? 0;
  const wind = current?.wind_speed_10m ?? 10;
  const uv = current?.uv_index ?? 3;

  let outfit = 'Comfortable light clothing with layering.';
  if (temp < 10) outfit = 'Warm insulated jacket, thermal layer, beanie, and scarf.';
  else if (temp < 18) outfit = 'Light sweater or windbreaker jacket with long trousers.';
  else if (temp > 28) outfit = 'Breathable cotton shirt, shorts, sunglasses, and UV protection.';

  let rainTip = precip > 40 ? `⚠️ High chance of rain (${precip}%). Keep an umbrella or waterproof jacket handy.` : '☀️ Low rain likelihood today; ideal for outdoor activities.';
  let uvTip = uv >= 6 ? `🧢 High UV index (${uv}). Apply SPF 30+ sunscreen if spending time outside.` : `UV index is moderate (${uv}).`;

  let activityNote = activityContext ? `\n\n🎯 **Regarding your plan ("${activityContext}")**:\nWeather conditions (Temp: ${temp}°C, Rain: ${precip}%) are ${precip > 50 ? 'challenging. Consider having an indoor backup or raincoat ready.' : 'favorable! Proceed with appropriate outdoor preparation.'}` : '';

  return `📊 **Weather Planning Advisor for ${location}**

1. **Overall Day Assessment**: ${temp > 25 ? 'Warm and bright conditions ahead.' : temp < 12 ? 'Brisk cool day ahead; bundle up appropriately.' : 'Pleasant moderate conditions for daily routines.'}
2. **What to Wear**: ${outfit}
3. **Outdoor Window**: Best outdoor hours are typically between 09:00 AM and 05:00 PM.
4. **Advisories**:
   - ${rainTip}
   - ${uvTip}
   - Wind speed currently around ${wind} km/h.
5. **7-Day Outlook**: Keep an eye on upcoming temperature fluctuations across the week.${activityNote}`;
}

/**
 * Fetches AI or Rule-Based Planning Advice
 */
export async function fetchAiPlanningAdvice(params: {
  city: string;
  current: any;
  daily: any[];
  activityContext?: string;
}): Promise<string> {
  try {
    const res = await fetch('/api/ai-planner', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await parseJsonResponse<{ recommendation?: string }>(res, 'AI planner');
    if (data.recommendation) {
      return data.recommendation;
    }
  } catch (err) {
    console.warn('AI Planner server endpoint failed or unavailable, using client rule-based planner fallback:', err);
  }

  // Fallback to client rule-based advice
  return generateClientPlanningAdvice(params.city, params.current, params.daily, params.activityContext);
}
