import { WindCategory, WindIntensityInfo, SpeedUnit, OpenMeteoResponse, ProcessedDailyForecast } from '../types';

/**
 * Returns the wind category based on wind speed in km/h.
 * Requirement 4:
 * calm/light (<20 km/h) -> green
 * moderate (20-40 km/h) -> yellow
 * strong (40-60 km/h) -> orange
 * gale (>60 km/h) -> red
 */
export function getWindCategory(speedKmH: number): WindCategory {
  if (speedKmH < 20) return 'calm';
  if (speedKmH <= 40) return 'moderate';
  if (speedKmH <= 60) return 'strong';
  return 'gale';
}

export function getWindIntensityInfo(speedKmH: number): WindIntensityInfo {
  const category = getWindCategory(speedKmH);

  switch (category) {
    case 'calm':
      return {
        category: 'calm',
        label: speedKmH < 5 ? 'Calm' : 'Light Breeze',
        beaufortScale: speedKmH < 1 ? 'Force 0 (Calm)' : speedKmH < 6 ? 'Force 1 (Light air)' : speedKmH < 12 ? 'Force 2 (Light breeze)' : 'Force 3 (Gentle breeze)',
        colorName: 'emerald',
        textColor: 'text-emerald-400',
        bgColor: 'bg-emerald-500/10',
        borderColor: 'border-emerald-500/30',
        badgeBg: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300',
        hexColor: '#10b981',
        glowRgba: 'rgba(16, 185, 129, 0.45)',
        particleColor: '#34d399',
        description: 'Gentle air movement, calm seas and relaxed conditions.',
      };
    case 'moderate':
      return {
        category: 'moderate',
        label: 'Moderate Wind',
        beaufortScale: speedKmH < 29 ? 'Force 4 (Moderate breeze)' : 'Force 5 (Fresh breeze)',
        colorName: 'amber',
        textColor: 'text-amber-400',
        bgColor: 'bg-amber-500/10',
        borderColor: 'border-amber-500/30',
        badgeBg: 'bg-amber-500/20 border-amber-500/40 text-amber-300',
        hexColor: '#f59e0b',
        glowRgba: 'rgba(245, 158, 11, 0.45)',
        particleColor: '#fbbf24',
        description: 'Noticeable dust and leaves stirring; small branches move.',
      };
    case 'strong':
      return {
        category: 'strong',
        label: 'Strong Breeze',
        beaufortScale: speedKmH < 50 ? 'Force 6 (Strong breeze)' : 'Force 7 (High wind)',
        colorName: 'orange',
        textColor: 'text-orange-400',
        bgColor: 'bg-orange-500/10',
        borderColor: 'border-orange-500/30',
        badgeBg: 'bg-orange-500/20 border-orange-500/40 text-orange-300',
        hexColor: '#f97316',
        glowRgba: 'rgba(249, 115, 22, 0.5)',
        particleColor: '#fb923c',
        description: 'Large branches in motion; umbrellas used with difficulty.',
      };
    case 'gale':
    default:
      return {
        category: 'gale',
        label: speedKmH >= 90 ? 'Storm / Violent Gale' : 'Gale Force',
        beaufortScale: speedKmH < 75 ? 'Force 8 (Gale)' : speedKmH < 89 ? 'Force 9 (Strong gale)' : speedKmH < 103 ? 'Force 10 (Storm)' : 'Force 11+ (Violent storm)',
        colorName: 'rose',
        textColor: 'text-rose-400',
        bgColor: 'bg-rose-500/10',
        borderColor: 'border-rose-500/30',
        badgeBg: 'bg-rose-500/20 border-rose-500/40 text-rose-300',
        hexColor: '#ef4444',
        glowRgba: 'rgba(239, 68, 68, 0.6)',
        particleColor: '#f43f5e',
        description: 'High winds, structural resistance, hazardous coastal conditions.',
      };
  }
}

/**
 * Converts a degree angle (0 = North) to a 16-point cardinal compass string.
 */
export function degreesToCardinal(deg: number): string {
  const normalized = ((deg % 360) + 360) % 360;
  const directions = [
    'N', 'NNE', 'NE', 'ENE',
    'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW',
    'W', 'WNW', 'NW', 'NNW',
  ];
  const index = Math.round(normalized / 22.5) % 16;
  return directions[index];
}

/**
 * Converts speed from km/h to other measurement units.
 */
export function convertSpeed(speedKmH: number, unit: SpeedUnit): number {
  switch (unit) {
    case 'mph':
      return speedKmH * 0.621371;
    case 'knots':
      return speedKmH * 0.539957;
    case 'm/s':
      return speedKmH / 3.6;
    case 'km/h':
    default:
      return speedKmH;
  }
}

export function formatSpeed(speedKmH: number, unit: SpeedUnit, precision = 1): string {
  const value = convertSpeed(speedKmH, unit);
  return value.toFixed(precision);
}

/**
 * Computes the circular mean (dominant meteorological direction) of an array of degree angles.
 */
export function calculateCircularMean(angles: number[]): number {
  if (!angles || angles.length === 0) return 0;

  let sumSin = 0;
  let sumCos = 0;

  for (const angle of angles) {
    const rad = (angle * Math.PI) / 180;
    sumSin += Math.sin(rad);
    sumCos += Math.cos(rad);
  }

  let meanRad = Math.atan2(sumSin, sumCos);
  let meanDeg = (meanRad * 180) / Math.PI;
  if (meanDeg < 0) {
    meanDeg += 360;
  }

  return Math.round(meanDeg);
}

/**
 * Transforms raw Open-Meteo payload into structured daily forecasts.
 */
export function processForecastData(data: OpenMeteoResponse): ProcessedDailyForecast[] {
  const { daily, hourly } = data;
  const days: ProcessedDailyForecast[] = [];

  const todayStr = new Date().toISOString().split('T')[0];

  for (let i = 0; i < daily.time.length; i++) {
    const dateStr = daily.time[i];
    const maxWind = daily.windspeed_10m_max[i] ?? 0;
    const maxGust = daily.windgusts_10m_max[i] ?? 0;

    // Collect hourly readings for this specific day
    const dayHourlyDirections: number[] = [];
    const hourlyTrend: { hour: number; speed: number; direction: number }[] = [];

    if (hourly && hourly.time) {
      for (let h = 0; h < hourly.time.length; h++) {
        const hTime = hourly.time[h];
        if (hTime.startsWith(dateStr)) {
          const dir = hourly.winddirection_10m[h] ?? 0;
          const spd = hourly.windspeed_10m[h] ?? 0;
          dayHourlyDirections.push(dir);
          const hourNum = new Date(hTime).getHours();
          hourlyTrend.push({
            hour: hourNum,
            speed: spd,
            direction: dir,
          });
        }
      }
    }

    const dominantDirection = calculateCircularMean(dayHourlyDirections);
    const dominantCardinal = degreesToCardinal(dominantDirection);
    const category = getWindCategory(maxWind);

    // Formatted day name (e.g. "Today", "Mon", "Tue")
    const dateObj = new Date(`${dateStr}T12:00:00`);
    const isToday = dateStr === todayStr || i === 0;

    const dayName = isToday
      ? 'Today'
      : dateObj.toLocaleDateString(undefined, { weekday: 'short' });

    const fullDateStr = dateObj.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });

    const maxTemp = daily.temperature_2m_max ? daily.temperature_2m_max[i] : undefined;
    const precipProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : undefined;

    days.push({
      date: dateStr,
      dayName,
      fullDateStr,
      isToday,
      maxWindSpeed: maxWind,
      maxGustSpeed: maxGust,
      dominantDirection,
      dominantCardinal,
      maxTemperature: maxTemp,
      precipitationProbability: precipProb,
      intensityCategory: category,
      hourlyTrend,
    });
  }

  return days;
}
