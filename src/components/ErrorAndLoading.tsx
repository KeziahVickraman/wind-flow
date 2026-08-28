import React from 'react';
import { AlertCircle, RefreshCw, MapPin, Radio } from 'lucide-react';
import { POPULAR_CITIES } from '../services/weatherApi';
import { GeoLocation } from '../types';

interface ErrorViewProps {
  message: string;
  onRetry: () => void;
  onSelectCity: (city: GeoLocation) => void;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  message,
  onRetry,
  onSelectCity,
}) => {
  return (
    <div
      id="wind-error-container"
      className="w-full max-w-2xl mx-auto my-12 p-8 sm:p-10 rounded-3xl bg-slate-900/90 border border-rose-500/30 backdrop-blur-xl shadow-2xl text-center animate-in fade-in zoom-in-95 duration-300"
    >
      <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 mx-auto flex items-center justify-center mb-4">
        <AlertCircle className="w-8 h-8" />
      </div>

      <h2 className="text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight">
        Station Coordinates Unavailable
      </h2>
      <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
        {message || 'Could not retrieve meteorological data for this search query. Please verify the city spelling or select a global station below.'}
      </p>

      <div className="flex justify-center gap-3 mb-8">
        <button
          type="button"
          onClick={onRetry}
          className="px-6 py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs uppercase tracking-wider rounded-full transition-all shadow-md hover:shadow-sky-500/25 flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry Geolocation</span>
        </button>
      </div>

      <div className="pt-6 border-t border-slate-800 text-left">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-3">
          Global Meteorological Stations:
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {POPULAR_CITIES.slice(0, 4).map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => onSelectCity(city)}
              className="p-3 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate">{city.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const LoadingSkeleton: React.FC = () => {
  return (
    <div
      id="wind-loading-container"
      className="w-full space-y-8 animate-pulse"
    >
      {/* Hero Skeleton */}
      <div className="w-full rounded-3xl bg-slate-900/80 border border-slate-800 p-8 sm:p-10 flex flex-col lg:flex-row gap-8 items-center justify-between">
        <div className="space-y-4 w-full lg:w-3/5">
          <div className="h-6 w-36 bg-slate-800 rounded-full" />
          <div className="h-12 w-64 bg-slate-800 rounded-2xl" />
          <div className="h-24 w-52 bg-slate-800 rounded-3xl" />
          <div className="grid grid-cols-3 gap-3 pt-4">
            <div className="h-16 bg-slate-800 rounded-2xl" />
            <div className="h-16 bg-slate-800 rounded-2xl" />
            <div className="h-16 bg-slate-800 rounded-2xl" />
          </div>
        </div>
        <div className="w-72 h-72 rounded-full border border-slate-800 bg-slate-950/60 flex items-center justify-center">
          <div className="w-32 h-32 rounded-full border border-slate-800 flex items-center justify-center">
            <Radio className="w-8 h-8 text-slate-700 animate-ping" />
          </div>
        </div>
      </div>

      {/* Forecast Strip Skeleton */}
      <div className="w-full rounded-3xl bg-slate-900/80 border border-slate-800 p-8">
        <div className="h-6 w-48 bg-slate-800 rounded-lg mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-48 bg-slate-800/80 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
};
