import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Loader2, History, Compass } from 'lucide-react';
import { GeocodingResult } from '../types/weather';
import { getCountryFlagEmoji } from '../utils/weatherUtils';
import { DEFAULT_CITIES, getRecentSearches } from '../utils/storage';

interface SearchBarProps {
  onSelectCity: (city: GeocodingResult) => void;
  selectedCity?: GeocodingResult;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSelectCity }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [recent, setRecent] = useState<GeocodingResult[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRecent(getRecentSearches());
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search query
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/weather/geocode?name=${encodeURIComponent(query.trim())}&count=8`);
        if (!res.ok) throw new Error('Geocoding query failed');
        const resText = await res.text();
        let data: any = {};
        try { data = JSON.parse(resText); } catch { data = {}; }
        setResults(data.results || []);
      } catch (err) {
        console.error('Search error:', err);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (city: GeocodingResult) => {
    onSelectCity(city);
    setQuery('');
    setIsOpen(false);
    setRecent(getRecentSearches());
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      {/* Search Input Box */}
      <div className="relative flex items-center">
        <div className="absolute left-4 text-slate-500">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search city (e.g. San Francisco, Tokyo, London)..."
          className="w-full bg-slate-900 border border-slate-800 rounded-full py-2.5 pl-10 pr-10 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors shadow-lg"
        />
        {query ? (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
            }}
            className="absolute right-3 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        ) : isLoading ? (
          <div className="absolute right-3">
            <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
          </div>
        ) : null}
      </div>

      {/* Quick Search Chips below input when not open */}
      {!isOpen && (
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 text-xs">
          <span className="text-slate-500 text-[11px] font-medium flex items-center gap-1 shrink-0 uppercase tracking-wider">
            <Compass className="w-3 h-3 text-blue-400" /> Popular:
          </span>
          {DEFAULT_CITIES.slice(0, 6).map((city) => (
            <button
              key={city.id}
              onClick={() => handleSelect(city)}
              className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs whitespace-nowrap transition-colors"
            >
              {getCountryFlagEmoji(city.country_code)} {city.name}
            </button>
          ))}
        </div>
      )}

      {/* Dropdown Results Box */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl shadow-black/80 backdrop-blur-xl z-50 max-h-96 overflow-y-auto no-scrollbar divide-y divide-slate-800/80">
          {/* Loading Indicator */}
          {isLoading && (
            <div className="p-4 flex items-center justify-center gap-2 text-slate-400 text-sm">
              <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
              Searching locations...
            </div>
          )}

          {/* Search Results */}
          {!isLoading && query.trim().length >= 2 && results.length > 0 && (
            <div className="p-2">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Found Locations ({results.length})
              </div>
              {results.map((city) => (
                <button
                  key={`${city.id}-${city.latitude}-${city.longitude}`}
                  onClick={() => handleSelect(city)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-sky-500/10 hover:border-sky-500/30 border border-transparent flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{getCountryFlagEmoji(city.country_code)}</span>
                    <div>
                      <div className="font-semibold text-slate-100 group-hover:text-sky-300 transition-colors">
                        {city.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {[city.admin1, city.country].filter(Boolean).join(', ')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-400 font-mono">
                    {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                    {city.elevation && <div>{city.elevation}m alt</div>}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* No Results Found */}
          {!isLoading && query.trim().length >= 2 && results.length === 0 && (
            <div className="p-6 text-center text-slate-400 text-sm">
              No matching cities found. Try checking spelling or search for major country/region names.
            </div>
          )}

          {/* Recent Searches */}
          {recent.length > 0 && query.trim().length < 2 && (
            <div className="p-2">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-sky-400" /> Recent Searches
              </div>
              {recent.map((city) => (
                <button
                  key={`recent-${city.id}-${city.latitude}`}
                  onClick={() => handleSelect(city)}
                  className="w-full text-left px-3.5 py-2 rounded-xl hover:bg-slate-700/60 flex items-center justify-between text-slate-200 hover:text-white transition-all text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <span>{getCountryFlagEmoji(city.country_code)}</span>
                    <span className="font-medium">{city.name}</span>
                    <span className="text-xs text-slate-400">({city.country})</span>
                  </div>
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                </button>
              ))}
            </div>
          )}

          {/* Popular Suggested Cities */}
          {query.trim().length < 2 && (
            <div className="p-2 bg-slate-900/40">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Popular Destinations
              </div>
              <div className="grid grid-cols-2 gap-1 p-1">
                {DEFAULT_CITIES.map((city) => (
                  <button
                    key={`popular-${city.id}`}
                    onClick={() => handleSelect(city)}
                    className="text-left px-3 py-2 rounded-lg hover:bg-slate-700/80 flex items-center gap-2 text-xs text-slate-300 hover:text-white transition-all"
                  >
                    <span>{getCountryFlagEmoji(city.country_code)}</span>
                    <span className="truncate">{city.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
