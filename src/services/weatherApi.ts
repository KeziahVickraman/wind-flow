import { AirQualityData, GeoLocation, HistoricalArchiveData, OpenMeteoResponse } from '../types';

export class WeatherApiError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'WeatherApiError';
  }
}

/**
 * 2. Search for matching places by name (requires 2+ characters).
 * Calls server endpoint /api/geocode or fallback directly to Open-Meteo Geocoding API.
 */
export async function searchCity(query: string, count = 5): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  // Try server endpoint first
  try {
    const res = await fetch(`/api/geocode?name=${encodeURIComponent(trimmed)}&count=${count}`);
    if (res.ok) {
      const json = await res.json();
      return (json.results || []).map((item: any) => ({
        id: item.id,
        name: item.name,
        latitude: item.latitude,
        longitude: item.longitude,
        country: item.country,
        country_code: item.country_code,
        admin1: item.admin1,
        timezone: item.timezone,
        elevation: item.elevation,
      }));
    }
  } catch {
    // Fallback to direct client-side fetch if server endpoint is unavailable
  }

  // Direct Geocoding API fallback
  const fallbackUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=${count}&language=en&format=json`;

  try {
    const response = await fetch(fallbackUrl);
    if (!response.ok) {
      throw new WeatherApiError(`Geocoding failed with status ${response.status}`);
    }

    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      return [];
    }

    return data.results.map((item: any) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      country: item.country,
      country_code: item.country_code,
      admin1: item.admin1,
      timezone: item.timezone,
      elevation: item.elevation,
    }));
  } catch (err: any) {
    if (err instanceof WeatherApiError) throw err;
    throw new WeatherApiError(
      err.message || 'Could not connect to geocoding service. Please check your network connection.'
    );
  }
}

/**
 * 1. Current conditions and 7-day forecast.
 * Calls /api/weather or fallback to direct Open-Meteo Weather API.
 */
export async function fetchWindForecast(lat: number, lon: number, timezone = 'auto'): Promise<OpenMeteoResponse> {
  // Try server endpoint first
  try {
    const res = await fetch(`/api/weather?latitude=${lat}&longitude=${lon}&timezone=${encodeURIComponent(timezone)}`);
    if (res.ok) {
      const data: OpenMeteoResponse = await res.json();
      if (data.current && data.daily) {
        return data;
      }
    }
  } catch {
    // Fallback to direct client-side fetch
  }

  // Direct Weather API fallback with full parameters
  const fallbackUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,windspeed_10m,winddirection_10m,windgusts_10m&hourly=windspeed_10m,winddirection_10m,temperature_2m,precipitation&daily=temperature_2m_max,precipitation_probability_max,windspeed_10m_max,windgusts_10m_max&timezone=${encodeURIComponent(timezone)}&forecast_days=7`;

  try {
    const response = await fetch(fallbackUrl);
    if (!response.ok) {
      throw new WeatherApiError(`Weather data request failed with status ${response.status}`);
    }

    const data: OpenMeteoResponse = await response.json();
    if (!data.current || !data.daily) {
      throw new WeatherApiError('Invalid data received from weather service.');
    }

    return data;
  } catch (err: any) {
    if (err instanceof WeatherApiError) throw err;
    throw new WeatherApiError(
      err.message || 'Could not fetch weather data. Please try again later.'
    );
  }
}

/**
 * 3. Air quality, including PM2.5 and AQI.
 * Calls /api/air-quality or fallback to Open-Meteo Air Quality API.
 */
export async function fetchAirQuality(lat: number, lon: number): Promise<AirQualityData | null> {
  // Try server endpoint first
  try {
    const res = await fetch(`/api/air-quality?latitude=${lat}&longitude=${lon}`);
    if (res.ok) {
      const data: AirQualityData = await res.json();
      return data;
    }
  } catch {
    // Fallback to direct client-side fetch
  }

  const fallbackUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,pm10,european_aqi,us_aqi`;

  try {
    const response = await fetch(fallbackUrl);
    if (response.ok) {
      const data: AirQualityData = await response.json();
      return data;
    }
    return null;
  } catch (err) {
    console.warn('Air quality data could not be retrieved:', err);
    return null;
  }
}

/**
 * 4. Historical weather for a date range.
 * Calls /api/historical or fallback to Open-Meteo Historical Archive API.
 */
export async function fetchHistoricalWeather(
  lat: number,
  lon: number,
  startDate: string,
  endDate: string
): Promise<HistoricalArchiveData | null> {
  // Try server endpoint first
  try {
    const res = await fetch(
      `/api/historical?latitude=${lat}&longitude=${lon}&start_date=${startDate}&end_date=${endDate}`
    );
    if (res.ok) {
      const data: HistoricalArchiveData = await res.json();
      return data;
    }
  } catch {
    // Fallback to direct client-side fetch
  }

  const fallbackUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${startDate}&end_date=${endDate}&daily=temperature_2m_max,windspeed_10m_max,windgusts_10m_max&timezone=auto`;

  try {
    const response = await fetch(fallbackUrl);
    if (response.ok) {
      const data: HistoricalArchiveData = await response.json();
      return data;
    }
    return null;
  } catch (err) {
    console.warn('Historical archive weather data could not be retrieved:', err);
    return null;
  }
}

/**
 * Curated list of prominent meteorological world cities and hotspots for instant discovery.
 */
export const POPULAR_CITIES: GeoLocation[] = [
  {
    name: 'Singapore',
    country: 'Singapore',
    admin1: 'Singapore',
    latitude: 1.29,
    longitude: 103.85,
    timezone: 'Asia/Singapore',
  },
  {
    name: 'Wellington',
    country: 'New Zealand',
    admin1: 'Wellington',
    latitude: -41.2865,
    longitude: 174.7762,
    timezone: 'Pacific/Auckland',
  },
  {
    name: 'San Francisco',
    country: 'United States',
    admin1: 'California',
    latitude: 37.7749,
    longitude: -122.4194,
    timezone: 'America/Los_Angeles',
  },
  {
    name: 'Reykjavik',
    country: 'Iceland',
    admin1: 'Capital Region',
    latitude: 64.1466,
    longitude: -21.9426,
    timezone: 'Atlantic/Reykjavik',
  },
  {
    name: 'Cape Town',
    country: 'South Africa',
    admin1: 'Western Cape',
    latitude: -33.9249,
    longitude: 18.4241,
    timezone: 'Africa/Johannesburg',
  },
  {
    name: 'Tokyo',
    country: 'Japan',
    admin1: 'Tokyo',
    latitude: 35.6762,
    longitude: 139.6503,
    timezone: 'Asia/Tokyo',
  },
  {
    name: 'London',
    country: 'United Kingdom',
    admin1: 'England',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
  },
  {
    name: 'Punta Arenas',
    country: 'Chile',
    admin1: 'Magallanes',
    latitude: -53.1638,
    longitude: -70.9171,
    timezone: 'America/Punta_Arenas',
  },
];
