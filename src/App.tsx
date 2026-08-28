import React, { useState, useEffect, useCallback } from 'react';
import {
  GeoLocation,
  OpenMeteoResponse,
  ProcessedDailyForecast,
  SpeedUnit,
  AirQualityData,
} from './types';
import {
  fetchWindForecast,
  fetchAirQuality,
  POPULAR_CITIES,
} from './services/weatherApi';
import { processForecastData, getWindIntensityInfo } from './utils/wind';
import { WindCanvas } from './components/WindCanvas';
import { SearchBar } from './components/SearchBar';
import { HeroSection } from './components/HeroSection';
import { ForecastStrip } from './components/ForecastStrip';
import { HourlyTimeline } from './components/HourlyTimeline';
import { HistoricalArchiveSection } from './components/HistoricalArchiveSection';
import { ErrorView, LoadingSkeleton } from './components/ErrorAndLoading';
import {
  RefreshCw,
  Sparkles,
} from 'lucide-react';

export default function App() {
  // Default to Singapore (coordinates: 1.29, 103.85)
  const [selectedLocation, setSelectedLocation] = useState<GeoLocation>(POPULAR_CITIES[0]);
  const [weatherData, setWeatherData] = useState<OpenMeteoResponse | null>(null);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [forecast, setForecast] = useState<ProcessedDailyForecast[]>([]);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [unit, setUnit] = useState<SpeedUnit>('km/h');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [interactiveParticles, setInteractiveParticles] = useState<boolean>(true);

  // Load weather and air quality data for current location
  const loadWeather = useCallback(async (loc: GeoLocation) => {
    setIsLoading(true);
    setError(null);
    try {
      const [forecastRes, aqiRes] = await Promise.allSettled([
        fetchWindForecast(loc.latitude, loc.longitude, loc.timezone || 'auto'),
        fetchAirQuality(loc.latitude, loc.longitude),
      ]);

      if (forecastRes.status === 'fulfilled') {
        const data = forecastRes.value;
        setWeatherData(data);
        const processed = processForecastData(data);
        setForecast(processed);
        setSelectedDayIndex(0);
      } else {
        throw forecastRes.reason;
      }

      if (aqiRes.status === 'fulfilled') {
        setAirQuality(aqiRes.value);
      } else {
        setAirQuality(null);
      }
    } catch (err: any) {
      console.error(err);
      setError(
        err.message || 'Failed to fetch meteorological data. Please try another city.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(selectedLocation);
  }, [selectedLocation, loadWeather]);

  const handleSelectCity = (city: GeoLocation) => {
    setSelectedLocation(city);
  };

  const handleRefresh = () => {
    loadWeather(selectedLocation);
  };

  const currentSpeed = weatherData?.current.windspeed_10m ?? 12;
  const currentDirection = weatherData?.current.winddirection_10m ?? 45;
  const currentGusts = weatherData?.current.windgusts_10m ?? 18;

  const selectedDay = forecast[selectedDayIndex];

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100 font-sans selection:bg-sky-500/30 selection:text-sky-200 overflow-x-hidden">
      {/* Background Animated Wind Particle Field */}
      <div className="fixed inset-0 z-0 pointer-events-auto">
        <WindCanvas
          windSpeed={currentSpeed}
          windDirection={currentDirection}
          gustSpeed={currentGusts}
          interactive={interactiveParticles}
          className="opacity-80"
        />
        {/* Geometric Balance dark canvas radial vignette */}
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#020617]/50 to-[#020617]/90 pointer-events-none" />
      </div>

      {/* Main Foreground Container */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-40 bg-[#020617]/85 backdrop-blur-xl border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between">
            {/* Logo and Brand - Geometric Balance Target Icon */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-sky-400 flex items-center justify-center shadow-lg shadow-sky-500/10">
                <div className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl font-black tracking-tighter uppercase text-sky-100 font-mono">
                    WINDSCOPE
                  </span>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/40 hidden sm:inline-block">
                    SYNOPTIC RADAR
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest hidden sm:block">
                  Vector Flow &bull; 7-Day Velocity Outlook &bull; Air Quality
                </span>
              </div>
            </div>

            {/* Quick Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Particle interaction toggle */}
              <button
                type="button"
                onClick={() => setInteractiveParticles(!interactiveParticles)}
                className={`px-3 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                  interactiveParticles
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                    : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'
                }`}
                title={interactiveParticles ? 'Interactive mouse disturbance active' : 'Static wind drift'}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden md:inline">
                  {interactiveParticles ? 'Dynamic Field' : 'Calm Field'}
                </span>
              </button>

              {/* Refresh button */}
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isLoading}
                id="refresh-weather-btn"
                className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-full border border-slate-800 transition-all disabled:opacity-50 flex items-center gap-1.5 text-xs font-bold"
                title="Refresh atmospheric data"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
                <span className="hidden sm:inline">Sync</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Search Bar */}
          <SearchBar
            currentCity={selectedLocation}
            onSelectCity={handleSelectCity}
            isLoading={isLoading}
          />

          {/* Interactive States */}
          {error ? (
            <ErrorView
              message={error}
              onRetry={handleRefresh}
              onSelectCity={handleSelectCity}
            />
          ) : isLoading && !weatherData ? (
            <LoadingSkeleton />
          ) : weatherData ? (
            <div className="space-y-6">
              {/* Hero Section with Live Telemetry & PM2.5 */}
              <HeroSection
                location={selectedLocation}
                current={weatherData.current}
                unit={unit}
                airQuality={airQuality}
                onToggleUnit={setUnit}
              />

              {/* 7-Day Forecast Strip */}
              <ForecastStrip
                forecast={forecast}
                unit={unit}
                selectedDayIndex={selectedDayIndex}
                onSelectDay={setSelectedDayIndex}
              />

              {/* 24-Hour Detailed Profile for Selected Day */}
              {selectedDay && (
                <HourlyTimeline
                  day={selectedDay}
                  unit={unit}
                />
              )}

              {/* Historical Archive Climatology Module */}
              <HistoricalArchiveSection
                location={selectedLocation}
                unit={unit}
              />
            </div>
          ) : null}
        </main>

        {/* Footer */}
        <footer className="relative z-10 border-t border-slate-800 bg-[#020617]/90 backdrop-blur-md py-6 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-400 uppercase tracking-wider font-mono">WINDSCOPE</span>
              <span>&bull;</span>
              <span>Open-Meteo High-Resolution Forecasting, Geocoding, Air Quality & Archive APIs</span>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-500 font-mono">
              <span>0° = North Trajectory</span>
              <span>&bull;</span>
              <span>Real-Time Streamline Physics</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

