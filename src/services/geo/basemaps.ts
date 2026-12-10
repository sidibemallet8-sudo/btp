import type { StyleSpecification } from 'maplibre-gl';
import { BasemapProviderConfig, BasemapProviderId } from '../../types/niya';

export const BASEMAP_PROVIDERS: BasemapProviderConfig[] = [
  {
    id: 'osm-standard',
    label: 'OpenStreetMap (Standard)',
    available: true,
    attribution: '© OpenStreetMap contributors',
  },
  {
    id: 'satellite-unconfigured',
    label: 'Imagerie Satellite (Fournisseur externe requis)',
    available: false,
    attribution: '',
    note: 'Aucun fournisseur satellite configuré dans cette version client. Architecture prête pour un flux XYZ/WMTS authentifié via backend.',
  },
];

export interface SatelliteProviderSpec {
  id: string;
  label: string;
  tileUrlTemplate: string;
  attribution: string;
  maxZoom: number;
}

export function buildMapLibreStyle(
  providerId: BasemapProviderId,
  customSatellite?: SatelliteProviderSpec
): StyleSpecification {
  if (providerId === 'satellite-unconfigured' && customSatellite) {
    return {
      version: 8,
      sources: {
        'custom-satellite': {
          type: 'raster',
          tiles: [customSatellite.tileUrlTemplate],
          tileSize: 256,
          attribution: customSatellite.attribution,
          maxzoom: customSatellite.maxZoom,
        },
      },
      layers: [
        {
          id: 'custom-satellite-layer',
          type: 'raster',
          source: 'custom-satellite',
        },
      ],
    };
  }

  return {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '© OpenStreetMap contributors',
        maxzoom: 19,
      },
    },
    layers: [
      {
        id: 'osm-tiles',
        type: 'raster',
        source: 'osm',
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  };
}
