import { GeoLocation, OpenMeteoResponse } from '../types';

export class WeatherApiError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'WeatherApiError';
  }
}

/**
 * Searches for matching cities using Open-Meteo Geocoding API.
 */
export async function searchCity(query: string, count = 5): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=${count}&language=en&format=json`;

  try {
    const response = await fetch(url);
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
      err.message || 'Could not connect to geocoding service. Please check your internet connection.'
    );
  }
}

/**
 * Fetches current wind, hourly stream, and 7-day forecast from Open-Meteo Weather API.
 */
export async function fetchWindForecast(lat: number, lon: number): Promise<OpenMeteoResponse> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,windspeed_10m,winddirection_10m,windgusts_10m&hourly=windspeed_10m,winddirection_10m,temperature_2m&daily=windspeed_10m_max,windgusts_10m_max&timezone=auto&forecast_days=7`;

  try {
    const response = await fetch(url);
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
 * Fallback curated list of famous windy & coastal world cities for instant exploration.
 */
export const POPULAR_CITIES: GeoLocation[] = [
  {
    name: 'Wellington',
    country: 'New Zealand',
    admin1: 'Wellington',
    latitude: -41.2865,
    longitude: 174.7762,
  },
  {
    name: 'San Francisco',
    country: 'United States',
    admin1: 'California',
    latitude: 37.7749,
    longitude: -122.4194,
  },
  {
    name: 'Reykjavik',
    country: 'Iceland',
    admin1: 'Capital Region',
    latitude: 64.1466,
    longitude: -21.9426,
  },
  {
    name: 'Cape Town',
    country: 'South Africa',
    admin1: 'Western Cape',
    latitude: -33.9249,
    longitude: 18.4241,
  },
  {
    name: 'Chicago',
    country: 'United States',
    admin1: 'Illinois',
    latitude: 41.8781,
    longitude: -87.6298,
  },
  {
    name: 'Tokyo',
    country: 'Japan',
    admin1: 'Tokyo',
    latitude: 35.6762,
    longitude: 139.6503,
  },
  {
    name: 'London',
    country: 'United Kingdom',
    admin1: 'England',
    latitude: 51.5074,
    longitude: -0.1278,
  },
  {
    name: 'Punta Arenas',
    country: 'Chile',
    admin1: 'Magallanes',
    latitude: -53.1638,
    longitude: -70.9171,
  },
];
