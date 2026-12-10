import React, { useState } from 'react';
import {
  Crosshair,
  Eraser,
  Globe,
  Hand,
  MapPin,
  PenTool,
  Search,
  Undo2,
} from 'lucide-react';
import { BASEMAP_PROVIDERS } from '../../services/geo/basemaps';
import { BasemapProviderId, GeoSearchResult } from '../../types/niya';

export type GeoToolMode = 'navigate' | 'draw';

interface GeoToolbarProps {
  toolMode: GeoToolMode;
  onChangeToolMode: (mode: GeoToolMode) => void;
  verticesCount: number;
  onUndoVertex: () => void;
  onClearVertices: () => void;
  onFitView: () => void;
  basemapId: BasemapProviderId;
  onSelectBasemap: (id: BasemapProviderId) => void;
  onSelectSearchResult: (result: GeoSearchResult) => void;
  searchPlaces: (
    query: string,
    focusWestAfrica: boolean
  ) => Promise<{ results: GeoSearchResult[]; errorMessage?: string }>;
}

export const GeoToolbar: React.FC<GeoToolbarProps> = ({
  toolMode,
  onChangeToolMode,
  verticesCount,
  onUndoVertex,
  onClearVertices,
  onFitView,
  basemapId,
  onSelectBasemap,
  onSelectSearchResult,
  searchPlaces,
}) => {
  const [query, setQuery] = useState('');
  const [focusWestAfrica, setFocusWestAfrica] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<GeoSearchResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearchedEmpty, setHasSearchedEmpty] = useState(false);
  const [basemapNotice, setBasemapNotice] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(null);
    setHasSearchedEmpty(false);
    setIsSearching(true);

    const outcome = await searchPlaces(query, focusWestAfrica);
    setIsSearching(false);

    if (outcome.errorMessage) {
      setSearchError(outcome.errorMessage);
      setResults([]);
      return;
    }

    setResults(outcome.results);
    if (outcome.results.length === 0) {
      setHasSearchedEmpty(true);
    }
  };

  const handlePickResult = (item: GeoSearchResult) => {
    onSelectSearchResult(item);
    setResults([]);
    setHasSearchedEmpty(false);
  };

  const handleBasemapChange = (nextId: BasemapProviderId) => {
    const provider = BASEMAP_PROVIDERS.find((p) => p.id === nextId);
    if (provider && !provider.available) {
      setBasemapNotice(
        provider.note ||
          'Fournisseur satellite non configuré : aucune imagerie fictive n’est affichée.'
      );
      return;
    }
    setBasemapNotice(null);
    onSelectBasemap(nextId);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 space-y-3">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative flex-1 max-w-xl">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher une ville ou un lieu (ex. Bamako, Sikasso, Dakar, Paris)..."
                aria-label="Rechercher un lieu géographique"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                disabled={isSearching}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                {isSearching ? 'Recherche...' : 'Rechercher'}
              </button>

              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none whitespace-nowrap px-2">
                <input
                  type="checkbox"
                  checked={focusWestAfrica}
                  onChange={(e) => setFocusWestAfrica(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700 focus:ring-blue-700"
                />
                <span>Afrique de l’Ouest</span>
              </label>
            </div>
          </div>

          {/* Search Results Dropdown */}
          {results.length > 0 && (
            <div
              role="listbox"
              aria-label="Résultats de recherche géographique"
              className="mt-2 bg-white border border-slate-200 rounded-lg shadow-lg divide-y divide-slate-100 max-h-60 overflow-y-auto z-30 xl:absolute xl:left-0 xl:right-0"
            >
              {results.map((item) => (
                <button
                  key={item.placeId}
                  type="button"
                  onClick={() => handlePickResult(item)}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 transition-colors flex items-start justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-start gap-2 min-w-0">
                    <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-slate-800 line-clamp-2">
                      {item.displayName}
                    </span>
                  </span>
                  <span className="text-[11px] font-mono-tabular text-slate-500 shrink-0">
                    {item.lat.toFixed(4)}, {item.lon.toFixed(4)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </form>

        {/* Drawing & Navigation Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Mode Control */}
          <div
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200"
            role="group"
            aria-label="Mode d'interaction cartographique"
          >
            <button
              type="button"
              onClick={() => onChangeToolMode('navigate')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                toolMode === 'navigate'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Hand className="w-3.5 h-3.5 shrink-0" />
              <span>Navigation</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeToolMode('draw')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                toolMode === 'draw'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenTool className="w-3.5 h-3.5 shrink-0" />
              <span>Tracer parcelle</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onUndoVertex}
            disabled={verticesCount === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            title="Annuler le dernier sommet"
          >
            <Undo2 className="w-3.5 h-3.5 shrink-0" />
            <span>Annuler point</span>
          </button>

          <button
            type="button"
            onClick={onClearVertices}
            disabled={verticesCount === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            title="Effacer les points en cours"
          >
            <Eraser className="w-3.5 h-3.5 shrink-0" />
            <span>Effacer</span>
          </button>

          <button
            type="button"
            onClick={onFitView}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            title="Recentrer la carte"
          >
            <Crosshair className="w-3.5 h-3.5 shrink-0" />
            <span>Recentrer</span>
          </button>

          <div className="inline-flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              aria-label="Fond cartographique"
              value={basemapId}
              onChange={(e) => handleBasemapChange(e.target.value as BasemapProviderId)}
              className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-blue-700"
            >
              {BASEMAP_PROVIDERS.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Provider feedback & search notices */}
      {searchError && (
        <div
          role="alert"
          className="p-2.5 rounded-lg border border-red-200 bg-red-50 text-xs text-red-800"
        >
          {searchError}
        </div>
      )}

      {hasSearchedEmpty && !searchError && (
        <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700">
          Aucun lieu trouvé via OpenStreetMap Nominatim pour « {query.trim()} ». Essayez une orthographe alternative ou décochez le filtre géographique.
        </div>
      )}

      {basemapNotice && (
        <div className="p-2.5 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-center justify-between gap-3">
          <span>{basemapNotice}</span>
          <button
            type="button"
            onClick={() => setBasemapNotice(null)}
            className="text-amber-800 font-medium hover:underline shrink-0 cursor-pointer"
          >
            Fermer
          </button>
        </div>
      )}
    </div>
  );
};
