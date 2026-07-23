import React from 'react';
import { CloudSun, MapPin, Bookmark, Navigation, Activity } from 'lucide-react';
import { TempUnit, GeocodingResult } from '../types/weather';

interface NavbarProps {
  tempUnit: TempUnit;
  onToggleTempUnit: () => void;
  onLocateMe: () => void;
  isLocating: boolean;
  favoritesCount: number;
  onOpenFavorites: () => void;
  currentCity?: GeocodingResult;
}

export const Navbar: React.FC<NavbarProps> = ({
  tempUnit,
  onToggleTempUnit,
  onLocateMe,
  isLocating,
  favoritesCount,
  onOpenFavorites,
  currentCity,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <CloudSun className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Weather <span className="text-blue-400 font-light">Intelligence</span>
            </h1>
          </div>
        </div>

        {/* Current City indicator */}
        {currentCity && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-semibold text-white">{currentCity.name}</span>
            {currentCity.country && <span className="text-slate-500">({currentCity.country})</span>}
          </div>
        )}

        {/* Right Action Controls */}
        <div className="flex items-center gap-3">
          {/* API Status Pill */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 rounded-lg border border-slate-800 text-[11px] font-medium text-slate-400 tracking-wider">
            <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
            <span>OPEN-METEO ONLINE</span>
          </div>

          {/* Geolocation button */}
          <button
            onClick={onLocateMe}
            disabled={isLocating}
            title="Use current location"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition-colors disabled:opacity-50"
          >
            <Navigation className={`w-3.5 h-3.5 text-blue-400 ${isLocating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isLocating ? 'Locating...' : 'My Location'}</span>
          </button>

          {/* Temperature unit switch */}
          <div className="bg-slate-900 p-0.5 rounded-lg border border-slate-800 flex items-center">
            <button
              onClick={() => tempUnit !== 'C' && onToggleTempUnit()}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                tempUnit === 'C'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => tempUnit !== 'F' && onToggleTempUnit()}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                tempUnit === 'F'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              °F
            </button>
          </div>

          {/* Saved Favorites Drawer Trigger */}
          <button
            onClick={onOpenFavorites}
            className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition-colors"
            title="Saved Cities"
          >
            <Bookmark className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Saved</span>
            {favoritesCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {favoritesCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

