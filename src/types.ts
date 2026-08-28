export interface GeoLocation {
  id?: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
  elevation?: number;
}

export interface CurrentWeather {
  time: string;
  interval?: number;
  temperature_2m: number;
  windspeed_10m: number;
  winddirection_10m: number;
  windgusts_10m: number;
  precipitation?: number;
}

export interface HourlyWeather {
  time: string[];
  windspeed_10m: number[];
  winddirection_10m: number[];
  temperature_2m?: number[];
  precipitation?: number[];
}

export interface DailyWeatherRaw {
  time: string[];
  windspeed_10m_max: number[];
  windgusts_10m_max: number[];
  temperature_2m_max?: number[];
  precipitation_probability_max?: number[];
}

export interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_units?: {
    time: string;
    temperature_2m?: string;
    windspeed_10m?: string;
    winddirection_10m?: string;
    windgusts_10m?: string;
    precipitation?: string;
  };
  current: CurrentWeather;
  hourly_units?: {
    time: string;
    windspeed_10m?: string;
    winddirection_10m?: string;
  };
  hourly: HourlyWeather;
  daily_units?: {
    time: string;
    windspeed_10m_max?: string;
    windgusts_10m_max?: string;
    temperature_2m_max?: string;
    precipitation_probability_max?: string;
  };
  daily: DailyWeatherRaw;
}

export interface AirQualityData {
  latitude: number;
  longitude: number;
  current: {
    time: string;
    pm2_5: number;
    pm10?: number;
    european_aqi?: number;
    us_aqi?: number;
  };
  current_units?: {
    pm2_5: string;
    pm10?: string;
    european_aqi?: string;
    us_aqi?: string;
  };
}

export interface HistoricalArchiveData {
  latitude: number;
  longitude: number;
  daily: {
    time: string[];
    temperature_2m_max: number[];
    windspeed_10m_max?: number[];
    windgusts_10m_max?: number[];
  };
}

export interface ProcessedDailyForecast {
  date: string;
  dayName: string;
  fullDateStr: string;
  isToday: boolean;
  maxWindSpeed: number; // in km/h
  maxGustSpeed: number; // in km/h
  dominantDirection: number; // 0-360 degrees
  dominantCardinal: string;
  maxTemperature?: number; // °C
  precipitationProbability?: number; // %
  intensityCategory: WindCategory;
  hourlyTrend: {
    hour: number;
    speed: number;
    direction: number;
  }[];
}

export type WindCategory = 'calm' | 'moderate' | 'strong' | 'gale';

export interface WindIntensityInfo {
  category: WindCategory;
  label: string;
  beaufortScale: string;
  colorName: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
  badgeBg: string;
  hexColor: string;
  glowRgba: string;
  particleColor: string;
  description: string;
}

export type SpeedUnit = 'km/h' | 'mph' | 'knots' | 'm/s';
