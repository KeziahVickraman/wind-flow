import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X, Compass, Wind } from 'lucide-react';
import { GeoLocation } from '../types';
import { searchCity, POPULAR_CITIES } from '../services/weatherApi';

interface SearchBarProps {
  currentCity: GeoLocation | null;
  onSelectCity: (city: GeoLocation) => void;
  isLoading: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  currentCity,
  onSelectCity,
  isLoading,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeoLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const debounceTimerRef = useRef<any>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced autocomplete search
  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    setIsSearching(true);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const results = await searchCity(query, 6);
        setSuggestions(results);
        setShowDropdown(true);
      } catch (err) {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    setIsSearching(true);
    setShowDropdown(false);
    try {
      const results = await searchCity(query, 1);
      if (results.length > 0) {
        onSelectCity(results[0]);
        setQuery('');
        setSuggestions([]);
      } else {
        setSuggestions([]);
        setShowDropdown(true); // Will show "no matching city"
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelect = (city: GeoLocation) => {
    onSelectCity(city);
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }

    setGeoError(null);
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        // Attempt to find friendly name or fallback to coordinates
        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          if (res.ok) {
            const data = await res.json();
            const cityName = data.city || data.locality || data.principalSubdivision || 'Current Location';
            onSelectCity({
              name: cityName,
              latitude,
              longitude,
              country: data.countryName,
              admin1: data.principalSubdivision,
            });
          } else {
            onSelectCity({
              name: 'My Location',
              latitude,
              longitude,
            });
          }
        } catch {
          onSelectCity({
            name: 'My Location',
            latitude,
            longitude,
          });
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        setGeoError(
          err.code === 1
            ? 'Location access was denied. Search manually above.'
            : 'Unable to retrieve location coordinates.'
        );
        setTimeout(() => setGeoError(null), 4000);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div ref={containerRef} className="w-full max-w-3xl mx-auto mb-6 relative z-30">
      {/* Main Search Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="relative flex items-center bg-slate-900/90 border border-slate-800 rounded-full shadow-2xl backdrop-blur-md transition-all duration-300 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 px-2"
      >
        <div className="pl-4 pr-2 text-slate-400 flex items-center">
          <Search className="w-5 h-5 text-sky-400" />
        </div>

        <input
          id="city-search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (suggestions.length > 0) setShowDropdown(true);
          }}
          placeholder="Search global city (e.g. Wellington, Tokyo, Reykjavik)..."
          className="w-full py-3.5 px-2 bg-transparent text-white text-base placeholder-slate-500 font-medium focus:outline-none font-sans"
          autoComplete="off"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              setShowDropdown(false);
            }}
            className="p-1.5 mr-1 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
            title="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* GPS Location Button */}
        <button
          type="button"
          onClick={handleUseLocation}
          disabled={isLocating || isLoading}
          id="use-my-location-btn"
          className="mr-1 p-2 text-slate-400 hover:text-sky-400 rounded-full hover:bg-slate-800/80 transition-colors disabled:opacity-50 flex items-center gap-1.5 text-xs font-bold"
          title="Use my current GPS location"
        >
          {isLocating ? (
            <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
          ) : (
            <MapPin className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">Near Me</span>
        </button>

        {/* Search Submit Button */}
        <button
          type="submit"
          disabled={isLoading || isSearching || !query.trim()}
          id="search-submit-btn"
          className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold uppercase tracking-wider rounded-full transition-all shadow-md hover:shadow-sky-500/25 disabled:opacity-40 disabled:pointer-events-none flex items-center gap-2"
        >
          {isSearching || isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <span>Search</span>
          )}
        </button>
      </form>

      {/* Geolocation Feedback Message */}
      {geoError && (
        <div className="mt-2 text-xs text-amber-400 bg-amber-950/40 border border-amber-800/40 px-3 py-1.5 rounded-xl flex items-center gap-2 animate-in fade-in duration-200">
          <span>{geoError}</span>
        </div>
      )}

      {/* Autocomplete Suggestions Dropdown */}
      {showDropdown && (
        <div
          id="search-suggestions-dropdown"
          className="absolute left-0 right-0 top-full mt-2 bg-slate-900/98 border border-slate-800 rounded-2xl shadow-2xl backdrop-blur-xl overflow-hidden z-50 divide-y divide-slate-800/80"
        >
          {isSearching ? (
            <div className="px-4 py-3 flex items-center justify-center gap-2 text-sm text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
              <span>Finding locations...</span>
            </div>
          ) : suggestions.length > 0 ? (
            suggestions.map((city, idx) => (
              <button
                key={`${city.latitude}-${city.longitude}-${idx}`}
                type="button"
                onClick={() => handleSelect(city)}
                className="w-full px-5 py-3.5 text-left hover:bg-slate-800/80 flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                  <div>
                    <span className="text-sm font-bold text-slate-100 group-hover:text-sky-300">
                      {city.name}
                    </span>
                    {(city.admin1 || city.country) && (
                      <span className="text-xs text-slate-400 ml-2">
                        {[city.admin1, city.country].filter(Boolean).join(', ')}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                </span>
              </button>
            ))
          ) : query.length >= 2 ? (
            <div className="px-4 py-3 text-center text-sm text-slate-400">
              No matching cities found for "{query}". Try another spelling.
            </div>
          ) : null}
        </div>
      )}

      {/* Quick City Discovery Chips */}
      <div className="mt-3 flex items-center gap-1.5 flex-wrap justify-center sm:justify-start">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 mr-1">
          <Wind className="w-3.5 h-3.5 text-sky-400" />
          Hotspots:
        </span>
        {POPULAR_CITIES.map((city) => {
          const isSelected =
            currentCity &&
            currentCity.name.toLowerCase() === city.name.toLowerCase();

          return (
            <button
              key={city.name}
              type="button"
              onClick={() => handleSelect(city)}
              className={`px-3 py-1 text-xs rounded-full transition-all font-bold tracking-tight flex items-center gap-1 ${
                isSelected
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <span>{city.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
