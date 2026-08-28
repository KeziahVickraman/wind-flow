import React, { useState, useEffect } from 'react';
import { GeoLocation, HistoricalArchiveData, SpeedUnit } from '../types';
import { fetchHistoricalWeather } from '../services/weatherApi';
import { formatSpeed } from '../utils/wind';
import {
  History,
  Calendar,
  Loader2,
  TrendingUp,
  AlertCircle,
  Thermometer,
  Zap,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface HistoricalArchiveSectionProps {
  location: GeoLocation;
  unit: SpeedUnit;
}

export const HistoricalArchiveSection: React.FC<HistoricalArchiveSectionProps> = ({
  location,
  unit,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [startDate, setStartDate] = useState('2026-07-01');
  const [endDate, setEndDate] = useState('2026-07-07');
  const [data, setData] = useState<HistoricalArchiveData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const presets = [
    { label: 'July 2026 Week', start: '2026-07-01', end: '2026-07-07' },
    { label: 'June 2026 Solstice', start: '2026-06-20', end: '2026-06-26' },
    { label: 'Spring 2026', start: '2026-04-01', end: '2026-04-07' },
    { label: 'Winter 2026', start: '2026-01-10', end: '2026-01-16' },
  ];

  const loadHistorical = async (start: string, end: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchHistoricalWeather(location.latitude, location.longitude, start, end);
      if (res && res.daily && res.daily.time && res.daily.time.length > 0) {
        setData(res);
      } else {
        setError('No archive records found for this specific date range.');
      }
    } catch (err: any) {
      setError(err?.message || 'Could not load archive data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !data && !loading) {
      loadHistorical(startDate, endDate);
    }
  }, [isOpen, location.latitude, location.longitude]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    loadHistorical(startDate, endDate);
  };

  const handleSelectPreset = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
    loadHistorical(start, end);
  };

  const maxRecordedWind = data?.daily.windspeed_10m_max
    ? Math.max(...data.daily.windspeed_10m_max.filter((v) => v !== null))
    : 0;

  const avgTemp = data?.daily.temperature_2m_max?.length
    ? data.daily.temperature_2m_max.reduce((a, b) => a + b, 0) / data.daily.temperature_2m_max.length
    : null;

  return (
    <div
      id="historical-archive-section"
      className="w-full rounded-3xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl p-6 sm:p-8 shadow-2xl mb-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="border-l-4 border-amber-400 bg-slate-800/30 pl-5 pr-8 py-2.5 rounded-r-2xl">
          <div className="flex items-center gap-2">
            <span className="text-xs text-amber-400 font-bold uppercase tracking-[0.2em]">
              Historical Archive API
            </span>
            <span className="text-slate-500">&bull;</span>
            <span className="text-xs text-slate-400 font-medium">
              Past Climatological Records & Extremes
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight mt-0.5">
            Climatology Archive & Historical Weather
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold uppercase tracking-wider rounded-full border border-slate-700 transition-colors flex items-center gap-2"
        >
          <History className="w-3.5 h-3.5 text-amber-400" />
          <span>{isOpen ? 'Collapse Archive' : 'Explore Historical Data'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-6 pt-6 border-t border-slate-800/80 animate-in fade-in duration-300">
          {/* Preset Buttons & Custom Form */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Presets:
              </span>
              {presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handleSelectPreset(p.start, p.end)}
                  className={`px-3 py-1 text-xs font-mono font-bold rounded-full transition-all border ${
                    startDate === p.start && endDate === p.end
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleApply} className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-transparent text-slate-200 focus:outline-none"
                />
                <span className="text-slate-500">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-transparent text-slate-200 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors disabled:opacity-50 flex items-center gap-1.5"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Query Archive'}
              </button>
            </form>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/40 text-rose-300 text-xs flex items-center gap-2.5 mb-6">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Loading Indicator */}
          {loading && (
            <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
              <span className="text-xs font-mono">Querying historical meteorological archives...</span>
            </div>
          )}

          {/* Data Visualization Grid */}
          {!loading && data && data.daily && data.daily.time && (
            <div className="space-y-6">
              {/* Summary telemetry cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Peak Historical Wind
                    </span>
                    <span className="font-mono text-lg font-bold text-white">
                      {formatSpeed(maxRecordedWind, unit, 0)} {unit}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
                    <Thermometer className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Avg Max Temp
                    </span>
                    <span className="font-mono text-lg font-bold text-white">
                      {avgTemp !== null ? `${avgTemp.toFixed(1)}°C` : 'N/A'}
                    </span>
                  </div>
                </div>

                <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Archived Days
                    </span>
                    <span className="font-mono text-lg font-bold text-white">
                      {data.daily.time.length} Days Recorded
                    </span>
                  </div>
                </div>
              </div>

              {/* Day-by-Day Historical List */}
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                {data.daily.time.map((dateStr, idx) => {
                  const maxWind = data.daily.windspeed_10m_max?.[idx] ?? 0;
                  const maxGust = data.daily.windgusts_10m_max?.[idx] ?? 0;
                  const maxTemp = data.daily.temperature_2m_max?.[idx] ?? 0;
                  const dateObj = new Date(`${dateStr}T12:00:00`);
                  const dayName = dateObj.toLocaleDateString(undefined, { weekday: 'short' });
                  const dateFormatted = dateObj.toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  });

                  return (
                    <div
                      key={dateStr}
                      className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/90 flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-xs font-bold font-mono text-slate-300 block">
                          {dayName}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono block">
                          {dateFormatted}
                        </span>
                      </div>

                      <div className="my-2 py-2 border-y border-slate-900">
                        <span className="text-[9px] uppercase font-bold text-slate-500 block">
                          Wind Peak
                        </span>
                        <span className="font-mono text-base font-bold text-amber-400">
                          {formatSpeed(maxWind, unit, 0)} <span className="text-[10px] text-slate-500">{unit}</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>{maxTemp.toFixed(0)}°C</span>
                        {maxGust > 0 && (
                          <span className="flex items-center gap-0.5 text-rose-400">
                            <Zap className="w-2.5 h-2.5" />
                            {formatSpeed(maxGust, unit, 0)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
