import React from 'react';
import { motion } from 'motion/react';
import { ProcessedDailyForecast, SpeedUnit } from '../types';
import {
  formatSpeed,
  getWindIntensityInfo,
} from '../utils/wind';
import {
  Zap,
  ArrowUp,
  Radio,
} from 'lucide-react';

interface ForecastStripProps {
  forecast: ProcessedDailyForecast[];
  unit: SpeedUnit;
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
}

export const ForecastStrip: React.FC<ForecastStripProps> = ({
  forecast,
  unit,
  selectedDayIndex,
  onSelectDay,
}) => {
  return (
    <div
      id="wind-forecast-section"
      className="w-full rounded-3xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl p-6 sm:p-8 shadow-2xl mb-8"
    >
      {/* Geometric Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="border-l-4 border-sky-400 bg-slate-800/30 pl-5 pr-8 py-3 rounded-r-2xl">
          <div className="flex items-center gap-2">
            <span className="text-xs text-sky-400 font-bold uppercase tracking-[0.2em]">
              7-Day Forecast
            </span>
            <span className="text-slate-500">&bull;</span>
            <span className="text-xs text-slate-400 font-medium">
              Maximum Velocity & Vector Flow
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
            Synoptic Outlook
          </h2>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 flex-wrap text-[11px] font-mono text-slate-400 bg-slate-950/80 px-4 py-2 rounded-xl border border-slate-800">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            &lt;20 Calm
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            20-40 Mod
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-orange-400" />
            40-60 Strong
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            &gt;60 Gale
          </span>
        </div>
      </div>

      {/* 7-Day Geometric Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
        {forecast.map((day, idx) => {
          const intensity = getWindIntensityInfo(day.maxWindSpeed);
          const isSelected = selectedDayIndex === idx;

          return (
            <motion.button
              key={day.date}
              type="button"
              onClick={() => onSelectDay(idx)}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              className={`relative flex flex-col justify-between p-4 rounded-2xl text-left transition-all border overflow-hidden ${
                isSelected
                  ? 'bg-slate-800/90 border-sky-400/80 shadow-lg shadow-sky-500/10 ring-1 ring-sky-500/30'
                  : 'bg-slate-950/60 hover:bg-slate-850 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              {/* Top color indicator accent bar */}
              <div
                className="absolute top-0 left-0 right-0 h-1 transition-colors"
                style={{ backgroundColor: intensity.hexColor }}
              />

              {/* Day and Date */}
              <div className="mb-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider font-mono ${
                      day.isToday ? 'text-sky-400' : 'text-slate-300'
                    }`}
                  >
                    {day.dayName}
                  </span>
                  {day.isToday && (
                    <span className="text-[9px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30 font-mono">
                      TODAY
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
                  {day.fullDateStr}
                </span>
              </div>

              {/* Vector Compass Arrow Badge */}
              <div className="my-2 flex items-center justify-between bg-slate-900/90 p-2 rounded-xl border border-slate-800">
                <div className="flex items-center gap-1.5">
                  <div
                    className="w-6 h-6 rounded-lg flex items-center justify-center border"
                    style={{
                      backgroundColor: `${intensity.hexColor}15`,
                      borderColor: `${intensity.hexColor}30`,
                      color: intensity.hexColor,
                    }}
                  >
                    <div
                      style={{
                        transform: `rotate(${day.dominantDirection}deg)`,
                        transition: 'transform 0.4s ease',
                      }}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-300">
                    {day.dominantCardinal}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                  {Math.round(day.dominantDirection)}°
                </span>
              </div>

              {/* Max Speed */}
              <div className="mt-2">
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500 block">
                  Max Wind
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span
                    className="font-mono text-2xl font-black tracking-tight"
                    style={{ color: intensity.hexColor }}
                  >
                    {formatSpeed(day.maxWindSpeed, unit, 0)}
                  </span>
                  <span className="text-xs font-bold text-slate-400 uppercase">
                    {unit}
                  </span>
                </div>
              </div>

              {/* Gusts & Thermal / Rain indicators */}
              <div className="mt-2 pt-2 border-t border-slate-800/80 flex flex-col space-y-1 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1 font-medium">
                    <Zap className="w-3 h-3 text-rose-400" />
                    Gusts
                  </span>
                  <span className="font-mono font-bold text-slate-300">
                    {formatSpeed(day.maxGustSpeed, unit, 0)} {unit}
                  </span>
                </div>
                {(day.maxTemperature !== undefined || day.precipitationProbability !== undefined) && (
                  <div className="flex items-center justify-between pt-1 border-t border-slate-900/60 text-[10px] font-mono text-slate-400">
                    <span>{day.maxTemperature !== undefined ? `${Math.round(day.maxTemperature)}°C` : ''}</span>
                    <span>{day.precipitationProbability !== undefined ? `${day.precipitationProbability}% rain` : ''}</span>
                  </div>
                )}
              </div>

              {/* Intensity Tag */}
              <div className="mt-3">
                <span
                  className={`text-[9px] font-bold px-2 py-0.5 rounded-md inline-block text-center w-full uppercase tracking-wider ${intensity.badgeBg}`}
                >
                  {intensity.label}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
