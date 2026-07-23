import express from 'express';
import path from 'path';
import https from 'https';
import http from 'http';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Robust JSON fetcher using native Node.js https/http modules.
 * Bypasses global undici fetch proxy TLS handshake errors ('wrong version number')
 * caused by environment HTTPS_PROXY settings in containerized runtime.
 */
function safeFetchJson(urlStr: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const url = new URL(urlStr);
    const client = url.protocol === 'https:' ? https : http;

    const req = client.get(
      urlStr,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; WeatherApp/1.0)',
          'Accept': 'application/json',
        },
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(body));
            } catch (e: any) {
              reject(new Error(`JSON parse error: ${e.message}`));
            }
          } else {
            reject(new Error(`API status ${res.statusCode}: ${body.slice(0, 150)}`));
          }
        });
      }
    );

    req.on('error', (err) => {
      // Fallback attempt with fetch if direct https module fails
      fetch(urlStr)
        .then(async (r) => {
          if (!r.ok) throw new Error(`HTTP status ${r.status}`);
          return r.json();
        })
        .then(resolve)
        .catch(() => reject(err));
    });

    req.setTimeout(12000, () => {
      req.destroy();
      reject(new Error('Connection request timeout'));
    });
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Open-Meteo Geocoding Proxy
  app.get('/api/weather/geocode', async (req, res) => {
    try {
      const name = req.query.name as string;
      if (!name || name.trim().length === 0) {
        return res.status(400).json({ error: 'City name is required' });
      }

      const count = req.query.count || '10';
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name.trim())}&count=${count}&language=en&format=json`;

      const data = await safeFetchJson(url);
      res.json(data);
    } catch (err: any) {
      console.error('Geocode API error:', err);
      res.status(500).json({ error: err.message || 'Failed to fetch geocoding data' });
    }
  });

  // Open-Meteo Forecast Proxy
  app.get('/api/weather/forecast', async (req, res) => {
    try {
      const { lat, lon, timezone } = req.query;
      if (!lat || !lon) {
        return res.status(400).json({ error: 'Latitude and longitude are required' });
      }

      const parsedLat = parseFloat(lat as string);
      const parsedLon = parseFloat(lon as string);

      if (isNaN(parsedLat) || isNaN(parsedLon)) {
        return res.status(400).json({ error: 'Invalid latitude or longitude numbers' });
      }

      const tz = (timezone as string) || 'auto';
      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.searchParams.set('latitude', parsedLat.toString());
      url.searchParams.set('longitude', parsedLon.toString());
      url.searchParams.set('timezone', tz);

      // Current weather params
      url.searchParams.set(
        'current',
        'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index'
      );

      // Hourly forecast params (note: 'time' is auto-included by Open-Meteo)
      url.searchParams.set(
        'hourly',
        'temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,uv_index,is_day'
      );

      // Daily forecast params (7-day forecast)
      url.searchParams.set(
        'daily',
        'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant'
      );

      const data = await safeFetchJson(url.toString());
      res.json(data);
    } catch (err: any) {
      console.error('Forecast API handler error:', err);
      res.status(500).json({ error: err.message || 'Failed to fetch weather forecast' });
    }
  });

function generateRuleBasedPlanningAdvice(city?: string, current?: any, daily?: any[], activityContext?: string): string {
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

  // Gemini AI Planning Recommendations Endpoint
  app.post('/api/ai-planner', async (req, res) => {
    try {
      const { city, current, daily, activityContext } = req.body || {};

      if (!process.env.GEMINI_API_KEY) {
        const fallbackText = generateRuleBasedPlanningAdvice(city, current, daily, activityContext);
        return res.json({
          recommendation: fallbackText,
          isFallback: true
        });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const prompt = `You are a world-class meteorological advisor and daily life/travel planner.
Analyze the weather data for ${city || 'the selected location'} and provide personalized, highly practical planning recommendations.

Weather Details:
- Current Temperature: ${current?.temperature_2m}°C (Feels like ${current?.apparent_temperature}°C)
- Current Weather Code/Condition: ${current?.weatherCodeDesc || current?.weather_code}
- Wind Speed: ${current?.wind_speed_10m} km/h
- Humidity: ${current?.relative_humidity_2m}%
- UV Index: ${current?.uv_index}
- Today Max/Min Temp: ${daily?.[0]?.tempMax}°C / ${daily?.[0]?.tempMin}°C
- Rain Probability Today: ${daily?.[0]?.precipProb}% (${daily?.[0]?.precipSum}mm)
- 7-Day Trend Overview: Highs ${daily?.map((d: any) => d.tempMax).slice(0, 7).join('°C, ')}°C

${activityContext ? `User special interest or planned activity: "${activityContext}"` : ''}

Provide structured output with:
1. Overall Day Assessment (1 concise punchy sentence)
2. What to Wear / Clothing Strategy
3. Best Outdoor Activities & Best Hours Today
4. Important Weather Alerts or Caution Tips (e.g. rain window, high UV, gusty winds, hydration)
5. 7-Day Planning Insight (best day for outdoor events, travel, laundry, or workouts)

Format your response clearly with emojis and short bullet points. Keep it engaging, empathetic, and ultra-practical.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt
      });

      const recommendationText = response.text || 'Unable to generate recommendations.';
      res.json({ recommendation: recommendationText });
    } catch (err: any) {
      console.error('AI Planner error:', err);
      const { city, current, daily, activityContext } = req.body || {};
      const fallbackText = generateRuleBasedPlanningAdvice(city, current, daily, activityContext);
      res.json({
        recommendation: fallbackText,
        isFallback: true,
        note: err.message
      });
    }
  });

  // Catch-all 404 for any unhandled /api routes before Vite SPA fallback
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Weather Intelligence server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
