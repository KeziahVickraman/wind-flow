import React from 'react';
import { GeoLocation, CurrentWeather, SpeedUnit, AirQualityData } from '../types';
import {
  getWindIntensityInfo,
  formatSpeed,
  degreesToCardinal,
} from '../utils/wind';
import { CompassGauge } from './CompassGauge';
import {
  Zap,
  Thermometer,
  Info,
  Radio,
  CloudRain,
  ShieldAlert,
} from 'lucide-react';

interface HeroSectionProps {
  location: GeoLocation;
  current: CurrentWeather;
  unit: SpeedUnit;
  airQuality?: AirQualityData | null;
  onToggleUnit: (unit: SpeedUnit) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  location,
  current,
  unit,
  airQuality,
  onToggleUnit,
}) => {
  const intensity = getWindIntensityInfo(current.windspeed_10m);
  const cardinal = degreesToCardinal(current.winddirection_10m);

  const units: SpeedUnit[] = ['km/h', 'mph', 'knots', 'm/s'];

  // Calculate AQI category
  const pm25 = airQuality?.current?.pm2_5;
  let aqiLabel = 'Good';
  let aqiColor = '#34d399'; // Emerald
  if (pm25 !== undefined) {
    if (pm25 > 55) {
      aqiLabel = 'Unhealthy';
      aqiColor = '#f87171'; // Rose
    } else if (pm25 > 35) {
      aqiLabel = 'Moderate';
      aqiColor = '#fbbf24'; // Amber
    } else if (pm25 > 12) {
      aqiLabel = 'Fair';
      aqiColor = '#38bdf8'; // Sky
    }
  }

  return (
    <div
      id="wind-hero-section"
      className="relative w-full rounded-3xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl p-6 sm:p-10 shadow-2xl overflow-hidden mb-8"
    >
      {/* Subtle geometric corner accent lines */}
      <div className="absolute top-0 left-0 w-24 h-24 border-t-2 border-l-2 border-sky-500/20 rounded-tl-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-24 h-24 border-b-2 border-r-2 border-sky-500/20 rounded-br-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Geometric Hero Metrics */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          {/* Header Row: Eyebrow + City + Unit Pill */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] bg-sky-950/60 text-sky-400 border border-sky-800/50">
                  <Radio className="w-3 h-3 animate-pulse text-sky-400" />
                  Current Conditions
                </span>
                {location.country && (
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    {location.country}
                  </span>
                )}
              </div>

              {/* Geometric Unit Selector */}
              <div className="inline-flex p-1 bg-slate-950/90 border border-slate-800 rounded-xl">
                {units.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => onToggleUnit(u)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      unit === u
                        ? 'bg-sky-500 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            {/* City Display Name */}
            <h1
              id="city-display-name"
              className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight"
            >
              {location.name}
              {location.admin1 && location.admin1 !== location.name && (
                <span className="text-xl sm:text-2xl font-normal text-slate-400 ml-3">
                  {location.admin1}
                </span>
              )}
            </h1>
            <p className="text-xs font-mono text-slate-400 mt-1.5">
              Lat {location.latitude.toFixed(2)}° &bull; Lon {location.longitude.toFixed(2)}° &bull; Timezone: {location.timezone || 'Auto'}
            </p>
          </div>

          {/* Geometric Balance Speed Cluster */}
          <div className="flex flex-wrap items-center gap-6 py-2 border-y border-slate-800/80">
            {/* Massive Sustained Speed Display */}
            <div className="flex items-baseline">
              <span
                id="current-wind-speed"
                className="font-mono text-7xl sm:text-8xl lg:text-9xl font-black tracking-tighter leading-none"
                style={{ color: intensity.hexColor }}
              >
                {formatSpeed(current.windspeed_10m, unit, 0)}
              </span>
              <div className="ml-3 flex flex-col">
                <span className="text-xl sm:text-2xl font-black text-slate-300 uppercase tracking-wider">
                  {unit}
                </span>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                  Sustained
                </span>
              </div>
            </div>

            {/* Vertical Hairline Separator */}
            <div className="hidden sm:block h-20 w-px bg-slate-800 self-center" />

            {/* Secondary Stacked Metrics */}
            <div className="flex flex-col space-y-2">
              <div>
                <span className="text-slate-500 uppercase text-[10px] font-bold tracking-widest block">
                  Peak Gusts
                </span>
                <span
                  id="current-wind-gusts"
                  className="font-mono text-2xl sm:text-3xl font-bold text-rose-400"
                >
                  {formatSpeed(current.windgusts_10m, unit, 0)}{' '}
                  <span className="text-xs text-slate-400 font-normal">{unit}</span>
                </span>
              </div>

              <div>
                <span className="text-slate-500 uppercase text-[10px] font-bold tracking-widest block">
                  Intensity Scale
                </span>
                <span
                  className="text-xs sm:text-sm font-bold uppercase tracking-wider"
                  style={{ color: intensity.hexColor }}
                >
                  {intensity.label} &bull; {intensity.beaufortScale.split('(')[0]}
                </span>
              </div>
            </div>
          </div>

          {/* Secondary Telemetry Grid: Temp, Precipitation, PM2.5, Gust factor */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Ambient Temperature */}
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <Thermometer className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Temp
                </span>
                <span className="font-mono text-base font-bold text-white">
                  {Math.round(current.temperature_2m)}°C
                </span>
              </div>
            </div>

            {/* Precipitation */}
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <CloudRain className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Rain
                </span>
                <span className="font-mono text-base font-bold text-white">
                  {current.precipitation !== undefined ? `${current.precipitation} mm` : '0 mm'}
                </span>
              </div>
            </div>

            {/* Air Quality PM2.5 */}
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  PM2.5 AQI
                </span>
                <span className="font-mono text-sm font-bold block" style={{ color: aqiColor }}>
                  {pm25 !== undefined ? `${pm25.toFixed(1)} µg` : 'Clean'}
                </span>
              </div>
            </div>

            {/* Gust Delta */}
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Gust Factor
                </span>
                <span className="font-mono text-base font-bold text-white">
                  +{Math.max(0, Math.round(current.windgusts_10m - current.windspeed_10m))} {unit}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Concentric Geometric Compass */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-2">
          <CompassGauge
            direction={current.winddirection_10m}
            speed={current.windspeed_10m}
            size="lg"
          />
        </div>
      </div>
    </div>
  );
};

