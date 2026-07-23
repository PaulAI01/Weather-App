import React from 'react';
import { Bookmark, X, MapPin, Trash2, ArrowRight } from 'lucide-react';
import { GeocodingResult } from '../types/weather';
import { getCountryFlagEmoji } from '../utils/weatherUtils';

interface FavoritesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  favorites: GeocodingResult[];
  onSelectCity: (city: GeocodingResult) => void;
  onRemoveFavorite: (city: GeocodingResult) => void;
  currentCity?: GeocodingResult;
}

export const FavoritesDrawer: React.FC<FavoritesDrawerProps> = ({
  isOpen,
  onClose,
  favorites,
  onSelectCity,
  onRemoveFavorite,
  currentCity,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col justify-between p-6 shadow-2xl">
        {/* Header */}
        <div>
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-amber-400 fill-amber-400" />
              <h3 className="font-bold text-lg text-white">Saved Cities</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs text-slate-400 mb-4">
            Quickly switch between your saved favorite locations.
          </p>

          {/* Favorites List */}
          {favorites.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No saved cities yet. Click the "Save City" bookmark button on any weather forecast card to add it here.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[70vh] overflow-y-auto no-scrollbar pr-1">
              {favorites.map((city) => {
                const isSelected =
                  currentCity?.latitude === city.latitude &&
                  currentCity?.longitude === city.longitude;

                return (
                  <div
                    key={`${city.id}-${city.latitude}`}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                      isSelected
                        ? 'bg-blue-600/10 border-blue-500/30'
                        : 'bg-slate-950 hover:bg-slate-900 border-slate-800'
                    }`}
                  >
                    <button
                      onClick={() => {
                        onSelectCity(city);
                        onClose();
                      }}
                      className="flex-1 text-left flex items-center gap-3"
                    >
                      <span className="text-xl">{getCountryFlagEmoji(city.country_code)}</span>
                      <div>
                        <div className="font-semibold text-slate-100 flex items-center gap-1.5 text-sm">
                          {city.name}
                          {isSelected && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-400">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          {[city.admin1, city.country].filter(Boolean).join(', ')}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          onSelectCity(city);
                          onClose();
                        }}
                        className="p-2 rounded-xl text-blue-400 hover:bg-blue-500/20 transition-all"
                        title="View Weather"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onRemoveFavorite(city)}
                        className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Remove from favorites"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 text-center text-xs text-slate-500">
          Open-Meteo Geocoding & Forecast Data Engine
        </div>
      </div>
    </div>
  );
};
