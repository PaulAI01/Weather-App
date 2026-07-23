import { WeatherData, PlanningSummary, ActivityScore } from '../types/weather';
import { getWeatherCondition } from './weatherUtils';

export function calculatePlanningSummary(data: WeatherData): PlanningSummary {
  const current = data.current;
  const daily = data.daily;
  const temp = current.temperature_2m;
  const apparentTemp = current.apparent_temperature;
  const wind = current.wind_speed_10m;
  const rain = current.precipitation;
  const code = current.weather_code;
  const uv = current.uv_index;
  const condition = getWeatherCondition(code, current.is_day);

  // Clothing Advice
  let clothingAdvice = '';
  const gearChecklist: string[] = [];

  if (temp < 0) {
    clothingAdvice = 'Heavy winter down parka, thermal base layer, insulated gloves, scarf, and warm beanie.';
    gearChecklist.push('Thermal gloves & beanie', 'Insulated boots', 'Moisturizer/lip balm');
  } else if (temp < 10) {
    clothingAdvice = 'Warm jacket or fleece layer, long trousers, closed shoes, and light sweater.';
    gearChecklist.push('Warm layer jacket', 'Comfortable closed footwear');
  } else if (temp < 20) {
    clothingAdvice = 'Comfortable jeans or chinos, long sleeve shirt or light hoodie, breathable shoes.';
    gearChecklist.push('Light jacket or sweater for evening');
  } else if (temp < 28) {
    clothingAdvice = 'Breathable cotton t-shirt, shorts or light trousers, sneakers.';
    gearChecklist.push('Sunglasses', 'Breathable fabrics');
  } else {
    clothingAdvice = 'Ultra-lightweight linen or moisture-wicking clothing, sun hat, and open sandals or breathable mesh shoes.';
    gearChecklist.push('Sun hat & UV sunglasses', 'Cold water flask', 'Light breathable attire');
  }

  // Rain / Waterproof gear check
  const rainProbToday = daily.precipitation_probability_max?.[0] || 0;
  if (rain > 0.1 || rainProbToday > 40 || condition.category === 'rain' || condition.category === 'thunder') {
    gearChecklist.push('Waterproof windbreaker or umbrella', 'Water-resistant footwear');
  }

  // UV Advice
  let uvAdvice = '';
  if (uv >= 8) {
    uvAdvice = 'Extreme UV hazard! Apply SPF 50+ broad spectrum sunscreen, wear UV400 sunglasses & sun hat. Seek shade between 11 AM - 4 PM.';
    gearChecklist.push('SPF 50+ Sunscreen');
  } else if (uv >= 6) {
    uvAdvice = 'High UV index. Apply SPF 30+ sunscreen every 2 hours and wear protective sunglasses outdoors.';
    gearChecklist.push('SPF 30+ Sunscreen');
  } else if (uv >= 3) {
    uvAdvice = 'Moderate UV index. Sun protection recommended if outdoors for over 30 minutes.';
  } else {
    uvAdvice = 'Low UV levels. Minimal sun protection required.';
  }

  // Activity suitability scores
  const activities: ActivityScore[] = [];

  // 1. Running & Jogging
  let runScore = 100;
  if (temp > 28) runScore -= (temp - 28) * 5;
  if (temp < 5) runScore -= (5 - temp) * 4;
  if (rain > 0.5) runScore -= 40;
  if (wind > 25) runScore -= 20;
  if (condition.category === 'thunder') runScore = 10;
  runScore = Math.max(0, Math.min(100, Math.round(runScore)));

  activities.push({
    name: 'Outdoor Running',
    iconName: 'Footprints',
    score: runScore,
    status: runScore >= 75 ? 'ideal' : runScore >= 45 ? 'moderate' : 'unfavorable',
    description: runScore >= 75 ? 'Great conditions for a run or jog.' : runScore >= 45 ? 'Fair conditions. Watch temp/rain.' : 'Unfavorable due to weather intensity.',
    tips: temp > 25 ? 'Hydrate well; run in early morning or evening.' : rain > 0 ? 'Wear a water-resistant running jacket.' : 'Pace yourself comfortably.'
  });

  // 2. Cycling & Commuting
  let cycleScore = 100;
  if (wind > 30) cycleScore -= (wind - 30) * 3;
  if (rain > 0.2) cycleScore -= 35;
  if (temp < 2) cycleScore -= 30;
  if (temp > 32) cycleScore -= 25;
  if (condition.category === 'thunder') cycleScore = 5;
  cycleScore = Math.max(0, Math.min(100, Math.round(cycleScore)));

  activities.push({
    name: 'Cycling & Biking',
    iconName: 'Bike',
    score: cycleScore,
    status: cycleScore >= 75 ? 'ideal' : cycleScore >= 45 ? 'moderate' : 'unfavorable',
    description: cycleScore >= 75 ? 'Smooth and pleasant ride ahead.' : cycleScore >= 45 ? 'Be cautious of wind gusts or damp asphalt.' : 'High wind/rain risk for two-wheelers.',
    tips: wind > 20 ? 'Strong headwinds expected, plan route carefully.' : 'Maintain tire grip on slick corners.'
  });

  // 3. Outdoor Dining & BBQ
  let bbqScore = 100;
  if (temp < 16) bbqScore -= (16 - temp) * 6;
  if (temp > 33) bbqScore -= (temp - 33) * 5;
  if (rain > 0.1) bbqScore -= 50;
  if (wind > 20) bbqScore -= 30;
  bbqScore = Math.max(0, Math.min(100, Math.round(bbqScore)));

  activities.push({
    name: 'Outdoor Dining & BBQ',
    iconName: 'Utensils',
    score: bbqScore,
    status: bbqScore >= 75 ? 'ideal' : bbqScore >= 45 ? 'moderate' : 'unfavorable',
    description: bbqScore >= 75 ? 'Perfect weather for patio, picnic, or BBQ.' : bbqScore >= 45 ? 'Bring light outerwear or sheltered seating.' : 'Indoor dining strongly recommended.',
    tips: bbqScore >= 75 ? 'Enjoy patio seating with friends.' : 'Ensure covered canopy or outdoor heaters.'
  });

  // 4. Drying Laundry Outdoors
  let laundryScore = 100;
  if (rain > 0.1 || rainProbToday > 35) laundryScore -= 60;
  if (current.relative_humidity_2m > 75) laundryScore -= 30;
  if (temp < 10) laundryScore -= 20;
  if (wind > 15) laundryScore += 10; // Wind speeds up drying!
  laundryScore = Math.max(0, Math.min(100, Math.round(laundryScore)));

  activities.push({
    name: 'Drying Clothes Outdoors',
    iconName: 'Shirt',
    score: laundryScore,
    status: laundryScore >= 75 ? 'ideal' : laundryScore >= 45 ? 'moderate' : 'unfavorable',
    description: laundryScore >= 75 ? 'Quick line drying with good airflow.' : laundryScore >= 45 ? 'Drying takes longer; monitor rain.' : 'Indoor clothes rack recommended.',
    tips: rainProbToday > 30 ? 'Rain chance today; keep eye on the clothesline.' : 'Good natural breeze for crisp clothes.'
  });

  // Best Outdoor Hours
  let bestOutdoorHours = '10:00 AM - 4:00 PM';
  if (data.hourly && data.hourly.time) {
    const hourlyTemps = data.hourly.temperature_2m.slice(0, 24);
    const hourlyPrecip = data.hourly.precipitation_probability.slice(0, 24);
    
    // Find hour index with lowest precip prob and comfortable temp (around 18-24 C)
    let bestIdx = 12;
    let minRisk = 999;
    for (let i = 8; i < 20; i++) {
      const pProb = hourlyPrecip[i] || 0;
      const t = hourlyTemps[i] || 20;
      const penalty = pProb * 2 + Math.abs(t - 21);
      if (penalty < minRisk) {
        minRisk = penalty;
        bestIdx = i;
      }
    }
    const startHour = bestIdx;
    const endHour = Math.min(23, bestIdx + 3);
    const formatH = (h: number) => (h === 0 ? '12 AM' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`);
    bestOutdoorHours = `${formatH(startHour)} - ${formatH(endHour)}`;
  }

  // Best Day This Week
  let bestDayThisWeek = {
    date: daily.time[0],
    dayName: 'Today',
    tempMax: daily.temperature_2m_max[0],
    reason: 'Pleasant temperature and clear sky condition.'
  };

  if (daily.time.length > 1) {
    let bestDayScore = -999;
    for (let i = 0; i < daily.time.length; i++) {
      const maxT = daily.temperature_2m_max[i];
      const pSum = daily.precipitation_sum[i];
      const pProb = daily.precipitation_probability_max[i] || 0;
      const windMax = daily.wind_speed_10m_max[i];
      
      // Calculate score for day
      let dayScore = 100 - pProb - pSum * 10 - Math.abs(maxT - 22) * 2 - (windMax > 30 ? (windMax - 30) : 0);
      if (dayScore > bestDayScore) {
        bestDayScore = dayScore;
        const dDate = new Date(daily.time[i]);
        const dayNameStr = i === 0 ? 'Today' : dDate.toLocaleDateString('en-US', { weekday: 'long' });
        bestDayThisWeek = {
          date: daily.time[i],
          dayName: dayNameStr,
          tempMax: Math.round(maxT),
          reason: pProb < 20 ? `Warmest clear day with ${pProb}% rain chance` : `Lowest precip volume (${pSum}mm) of the week`
        };
      }
    }
  }

  // Alerts
  const alerts: string[] = [];
  if (wind > 40) alerts.push(`High wind advisory: Gusts up to ${Math.round(current.wind_gusts_10m || wind)} km/h. Secure loose outdoor objects.`);
  if (rainProbToday > 70) alerts.push(`High rain probability (${rainProbToday}%) expected today.`);
  if (uv >= 8) alerts.push(`Extreme UV Index (${uv}). Avoid prolonged direct sun exposure.`);
  if (apparentTemp < -5) alerts.push(`Severe freeze warning: Feels like ${Math.round(apparentTemp)}°C. Frostbite risk on exposed skin.`);
  if (apparentTemp > 38) alerts.push(`Extreme heat index warning: Feels like ${Math.round(apparentTemp)}°C. Stay hydrated and indoors in air conditioning.`);

  return {
    clothingAdvice,
    gearChecklist,
    uvAdvice,
    bestOutdoorHours,
    bestDayThisWeek,
    activities,
    alerts
  };
}
