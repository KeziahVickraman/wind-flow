import React from 'react';
import { ProcessedDailyForecast, SpeedUnit } from '../types';
import {
  formatSpeed,
  getWindIntensityInfo,
  degreesToCardinal,
} from '../utils/wind';
import { ArrowUp, Activity } from 'lucide-react';

interface HourlyTimelineProps {
  day: ProcessedDailyForecast;
  unit: SpeedUnit;
}

export const HourlyTimeline: React.FC<HourlyTimelineProps> = ({ day, unit }) => {
  if (!day.hourlyTrend || day.hourlyTrend.length === 0) {
    return null;
  }

  // Find max speed in this day's hourly trend for proportional bar heights
  const maxHourlySpeed = Math.max(...day.hourlyTrend.map((h) => h.speed), 1);

  return (
    <div className="w-full rounded-3xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl p-6 sm:p-8 shadow-2xl mb-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="border-l-4 border-sky-400 bg-slate-800/30 pl-5 pr-8 py-2.5 rounded-r-2xl">
          <div className="flex items-center gap-2">
            <span className="text-xs text-sky-400 font-bold uppercase tracking-[0.2em]">
              Hourly Dispersion
            </span>
            <span className="text-slate-500">&bull;</span>
            <span className="text-xs text-slate-400 font-medium">
              {day.dayName} ({day.fullDateStr})
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight mt-0.5">
            24-Hour Velocity & Trajectory Profile
          </h3>
        </div>
      </div>

      {/* Horizontally scrollable 24-hour strip */}
      <div className="overflow-x-auto pb-3 pt-2">
        <div className="flex items-end gap-2 min-w-[760px] h-48 px-2">
          {day.hourlyTrend.map((hourData) => {
            const intensity = getWindIntensityInfo(hourData.speed);
            const heightPercent = Math.max(15, (hourData.speed / maxHourlySpeed) * 85);
            const hourLabel = `${hourData.hour.toString().padStart(2, '0')}:00`;

            return (
              <div
                key={hourData.hour}
                className="flex-1 flex flex-col items-center justify-end h-full group relative"
              >
                {/* Tooltip on hover */}
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 text-white text-[11px] font-mono px-2 py-1 rounded-md border border-slate-700 shadow-xl pointer-events-none z-20 whitespace-nowrap">
                  {hourLabel}: {formatSpeed(hourData.speed, unit, 1)} {unit} ({degreesToCardinal(hourData.direction)})
                </div>

                {/* Wind direction indicator arrow */}
                <div className="mb-2 p-1 rounded-md bg-slate-850 text-slate-400 group-hover:text-sky-300 transition-colors border border-slate-800">
                  <div
                    style={{
                      transform: `rotate(${hourData.direction}deg)`,
                      transition: 'transform 0.3s ease',
                    }}
                  >
                    <ArrowUp className="w-3 h-3" />
                  </div>
                </div>

                {/* Speed readout */}
                <span className="text-[10px] font-mono font-bold text-slate-300 mb-1.5">
                  {formatSpeed(hourData.speed, unit, 0)}
                </span>

                {/* Bar */}
                <div className="w-full bg-slate-950/80 rounded-t-lg overflow-hidden flex flex-col justify-end p-0.5 border-t border-x border-slate-800/80 h-28">
                  <div
                    className="w-full rounded-t-md transition-all duration-500 opacity-80 group-hover:opacity-100"
                    style={{
                      height: `${heightPercent}%`,
                      backgroundColor: intensity.hexColor,
                      boxShadow: `0 0 10px ${intensity.hexColor}30`,
                    }}
                  />
                </div>

                {/* Hour Label */}
                <span className="text-[10px] font-mono text-slate-500 mt-2 font-bold">
                  {hourData.hour % 3 === 0 ? hourLabel : `${hourData.hour}h`}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
