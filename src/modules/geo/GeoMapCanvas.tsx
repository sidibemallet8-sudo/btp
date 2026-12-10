import React, { useEffect, useRef, useState } from 'react';
import {
  AttributionControl,
  LngLatBounds,
  MapLibreMap,
  Marker,
  NavigationControl,
  ScaleControl,
  setWorkerUrl,
  type GeoJSONSource,
  type MapMouseEvent,
} from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';

setWorkerUrl(maplibreWorkerUrl);
import { buildMapLibreStyle } from '../../services/geo/basemaps';
import { buildPolygonFromVertices, formatCoordinatePair } from '../../services/geo/geometry';
import { BasemapProviderId, GeoSearchResult, LandParcel, LngLatTuple } from '../../types/niya';
import { GeoToolMode } from './GeoToolbar';

// Centre par défaut : Bamako, Mali
export const DEFAULT_MALI_CENTER: LngLatTuple = [-8.0029, 12.6392];

interface GeoMapCanvasProps {
  basemapId: BasemapProviderId;
  toolMode: GeoToolMode;
  vertices: LngLatTuple[];
  isPolygonValid: boolean;
  savedParcels?: LandParcel[];
  editingParcelId?: string | null;
  selectedSearchPlace: GeoSearchResult | null;
  focusRequestCounter: number;
  onAddVertex: (coord: LngLatTuple) => void;
  onMoveVertex: (index: number, coord: LngLatTuple) => void;
}

export const GeoMapCanvas: React.FC<GeoMapCanvasProps> = ({
  basemapId,
  toolMode,
  vertices,
  isPolygonValid,
  savedParcels = [],
  editingParcelId = null,
  selectedSearchPlace,
  focusRequestCounter,
  onAddVertex,
  onMoveVertex,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const vertexMarkersRef = useRef<Marker[]>([]);
  const searchMarkerRef = useRef<Marker | null>(null);

  const toolModeRef = useRef<GeoToolMode>(toolMode);
  const onAddVertexRef = useRef(onAddVertex);
  const onMoveVertexRef = useRef(onMoveVertex);

  toolModeRef.current = toolMode;
  onAddVertexRef.current = onAddVertex;
  onMoveVertexRef.current = onMoveVertex;

  const [isMapReady, setIsMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [cursorCoord, setCursorCoord] = useState<LngLatTuple | null>(null);

  // Initialisation unique de MapLibre GL JS
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    try {
      const map = new MapLibreMap({
        container: containerRef.current,
        style: buildMapLibreStyle(basemapId),
        center: DEFAULT_MALI_CENTER,
        zoom: 12,
        attributionControl: false,
      });

      map.addControl(new NavigationControl({ showCompass: true }), 'top-right');
      map.addControl(new ScaleControl({ maxWidth: 120, unit: 'metric' }), 'bottom-right');
      map.addControl(
        new AttributionControl({
          compact: true,
        }),
        'bottom-right'
      );

      map.on('load', () => {
        map.addSource('saved-parcels-source', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });

        map.addLayer({
          id: 'saved-parcels-fill',
          type: 'fill',
          source: 'saved-parcels-source',
          paint: {
            'fill-color': '#475569',
            'fill-opacity': 0.14,
          },
        });

        map.addLayer({
          id: 'saved-parcels-outline',
          type: 'line',
          source: 'saved-parcels-source',
          paint: {
            'line-color': '#334155',
            'line-width': 2,
          },
        });

        map.addSource('parcel-polygon-source', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });

        map.addSource('parcel-line-source', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });

        map.addLayer({
          id: 'parcel-polygon-fill',
          type: 'fill',
          source: 'parcel-polygon-source',
          paint: {
            'fill-color': '#1D4ED8',
            'fill-opacity': 0.22,
          },
        });

        map.addLayer({
          id: 'parcel-polygon-outline',
          type: 'line',
          source: 'parcel-polygon-source',
          paint: {
            'line-color': '#1E40AF',
            'line-width': 2.5,
          },
        });

        map.addLayer({
          id: 'parcel-line-draft',
          type: 'line',
          source: 'parcel-line-source',
          paint: {
            'line-color': '#1D4ED8',
            'line-width': 2,
            'line-dasharray': [2, 2],
          },
        });

        setIsMapReady(true);
      });

      map.on('mousemove', (e: MapMouseEvent) => {
        setCursorCoord([e.lngLat.lng, e.lngLat.lat]);
      });

      map.on('click', (e: MapMouseEvent) => {
        if (toolModeRef.current === 'draw') {
          onAddVertexRef.current([e.lngLat.lng, e.lngLat.lat]);
        }
      });

      map.on('error', () => {
        // Ne pas écraser une carte déjà chargée pour une simple tuile lente, mais signaler si non prête
      });

      mapRef.current = map;

      return () => {
        vertexMarkersRef.current.forEach((m) => m.remove());
        vertexMarkersRef.current = [];
        searchMarkerRef.current?.remove();
        searchMarkerRef.current = null;
        map.remove();
        mapRef.current = null;
      };
    } catch {
      setMapError(
        'Impossible d’initialiser le moteur cartographique WebGL (MapLibre GL JS) dans cet environnement.'
      );
    }
  }, []);

  // Curseur adapté au mode actif
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.getCanvas().style.cursor = toolMode === 'draw' ? 'crosshair' : 'grab';
  }, [toolMode, isMapReady]);

  // Mise à jour dynamique des couches GeoJSON et marqueurs de sommets
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    const polySource = map.getSource('parcel-polygon-source') as
      | GeoJSONSource
      | undefined;
    const lineSource = map.getSource('parcel-line-source') as
      | GeoJSONSource
      | undefined;

    if (polySource && lineSource) {
      const polygon = buildPolygonFromVertices(vertices);
      if (polygon) {
        polySource.setData({
          type: 'Feature',
          properties: {},
          geometry: polygon,
        });
        lineSource.setData({ type: 'FeatureCollection', features: [] });

        const fillColor = isPolygonValid ? '#1D4ED8' : '#DC2626';
        const lineColor = isPolygonValid ? '#1E40AF' : '#B91C1C';
        map.setPaintProperty('parcel-polygon-fill', 'fill-color', fillColor);
        map.setPaintProperty('parcel-polygon-outline', 'line-color', lineColor);
      } else {
        polySource.setData({ type: 'FeatureCollection', features: [] });
        if (vertices.length >= 2) {
          lineSource.setData({
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: vertices,
            },
          });
        } else {
          lineSource.setData({ type: 'FeatureCollection', features: [] });
        }
      }
    }

    // Recréation propre des poignées déplaçables de sommets
    vertexMarkersRef.current.forEach((m) => m.remove());
    vertexMarkersRef.current = vertices.map((coord, idx) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className =
        'w-6 h-6 rounded-full bg-white border-2 border-blue-700 hover:bg-blue-50 text-[10px] font-bold text-slate-900 shadow-sm flex items-center justify-center cursor-move transition-colors';
      el.textContent = String(idx + 1);
      el.title = `Sommet ${idx + 1} — Glisser pour déplacer`;

      const marker = new Marker({
        element: el,
        draggable: true,
        anchor: 'center',
      })
        .setLngLat(coord)
        .addTo(map);

      marker.on('dragend', () => {
        const lngLat = marker.getLngLat();
        onMoveVertexRef.current(idx, [lngLat.lng, lngLat.lat]);
      });

      return marker;
    });
  }, [vertices, isPolygonValid, isMapReady]);

  // Affichage des parcelles enregistrées du projet sur la carte
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    const savedSource = map.getSource('saved-parcels-source') as
      | GeoJSONSource
      | undefined;
    if (!savedSource) return;

    const visibleParcels = savedParcels.filter((p) => p.id !== editingParcelId);
    savedSource.setData({
      type: 'FeatureCollection',
      features: visibleParcels.map((parcel) => ({
        type: 'Feature',
        properties: { id: parcel.id, name: parcel.name },
        geometry: parcel.geometry,
      })),
    });
  }, [savedParcels, editingParcelId, isMapReady]);

  // Centrage sur le lieu sélectionné via Nominatim
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedSearchPlace) return;

    searchMarkerRef.current?.remove();

    const pin = document.createElement('div');
    pin.className =
      'w-4 h-4 rounded-full bg-slate-900 border-2 border-white shadow-md';

    searchMarkerRef.current = new Marker({ element: pin })
      .setLngLat([selectedSearchPlace.lon, selectedSearchPlace.lat])
      .addTo(map);

    if (selectedSearchPlace.boundingBox) {
      map.fitBounds(selectedSearchPlace.boundingBox, {
        padding: 48,
        maxZoom: 16,
        duration: 800,
      });
    } else {
      map.flyTo({
        center: [selectedSearchPlace.lon, selectedSearchPlace.lat],
        zoom: 14,
        duration: 800,
      });
    }
  }, [selectedSearchPlace]);

  // Action "Recentrer" manuelle sur la parcelle ou sur le Mali
  useEffect(() => {
    if (focusRequestCounter === 0) return;
    const map = mapRef.current;
    if (!map) return;

    if (vertices.length >= 2) {
      const bounds = new LngLatBounds();
      vertices.forEach((v) => bounds.extend(v));
      map.fitBounds(bounds, { padding: 64, maxZoom: 18, duration: 600 });
    } else if (vertices.length === 1) {
      map.flyTo({ center: vertices[0], zoom: 16, duration: 600 });
    } else if (selectedSearchPlace) {
      map.flyTo({
        center: [selectedSearchPlace.lon, selectedSearchPlace.lat],
        zoom: 14,
        duration: 600,
      });
    } else {
      map.flyTo({ center: DEFAULT_MALI_CENTER, zoom: 12, duration: 600 });
    }
  }, [focusRequestCounter]);

  return (
    <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[620px] bg-slate-100 border border-slate-200 rounded-xl overflow-hidden">
      {mapError ? (
        <div className="w-full h-full flex items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-2">
            <p className="text-sm font-semibold text-slate-900">Carte indisponible</p>
            <p className="text-xs text-slate-600">{mapError}</p>
          </div>
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-full" aria-label="Carte interactive MapLibre OpenStreetMap" />
      )}

      {/* Readout coordonnées & mode */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-col gap-1">
        <div className="bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg px-3 py-1.5 text-[11px] text-slate-700 shadow-sm">
          <span className="font-medium text-slate-900">EPSG:4326</span>
          <span className="mx-1.5 text-slate-300">·</span>
          <span className="font-mono-tabular">
            {cursorCoord
              ? formatCoordinatePair(cursorCoord)
              : formatCoordinatePair(DEFAULT_MALI_CENTER)}
          </span>
        </div>
        {toolMode === 'draw' && (
          <div className="bg-blue-700 text-white rounded-lg px-3 py-1 text-[11px] font-medium shadow-sm">
            Mode tracé actif : cliquez sur la carte pour placer un sommet
          </div>
        )}
      </div>
    </div>
  );
};
