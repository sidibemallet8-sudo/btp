import * as turf from '@turf/turf';
import { GeoJSONPolygonGeometry, LngLatTuple } from '../../types/niya';

export interface ParcelValidationResult {
  valid: boolean;
  reason?: string;
  polygon?: GeoJSONPolygonGeometry;
}

export interface ParcelComputedMetrics {
  areaSqm: number;
  areaHectares: number;
  perimeterMeters: number;
  centroid: LngLatTuple;
}

export function isSameCoordinate(a: LngLatTuple, b: LngLatTuple, tolerance = 1e-9): boolean {
  return Math.abs(a[0] - b[0]) <= tolerance && Math.abs(a[1] - b[1]) <= tolerance;
}

/**
 * Construit un anneau GeoJSON fermé [lon, lat] à partir des sommets placés.
 */
export function buildPolygonFromVertices(vertices: LngLatTuple[]): GeoJSONPolygonGeometry | null {
  if (vertices.length < 3) return null;

  const ring: LngLatTuple[] = vertices.map(([lng, lat]) => [lng, lat]);
  if (!isSameCoordinate(ring[0], ring[ring.length - 1])) {
    ring.push([ring[0][0], ring[0][1]]);
  }

  return {
    type: 'Polygon',
    coordinates: [ring],
  };
}

/**
 * Vérifie si la parcelle forme un polygone topologiquement valide (sans auto-intersection ni surface nulle).
 */
export function validateParcelVertices(vertices: LngLatTuple[]): ParcelValidationResult {
  if (vertices.length < 3) {
    return {
      valid: false,
      reason: 'Placez au moins 3 points sur la carte pour former une parcelle.',
    };
  }

  // Vérification de sommets distincts
  const uniquePoints: LngLatTuple[] = [];
  for (const pt of vertices) {
    if (!uniquePoints.some((existing) => isSameCoordinate(existing, pt, 1e-7))) {
      uniquePoints.push(pt);
    }
  }
  if (uniquePoints.length < 3) {
    return {
      valid: false,
      reason: 'La parcelle nécessite au moins 3 sommets géographiques distincts.',
    };
  }

  const geometry = buildPolygonFromVertices(vertices);
  if (!geometry) {
    return { valid: false, reason: 'Géométrie de polygone incomplète.' };
  }

  try {
    const feature = turf.polygon(geometry.coordinates);
    const selfIntersections = turf.kinks(feature);
    if (selfIntersections.features.length > 0) {
      return {
        valid: false,
        reason:
          'Polygone invalide : les segments se croisent (auto-intersection détectée). Déplacez ou supprimez un sommet.',
        polygon: geometry,
      };
    }

    const areaSqm = turf.area(feature);
    if (!Number.isFinite(areaSqm) || areaSqm < 0.5) {
      return {
        valid: false,
        reason: 'Polygone invalide : la surface calculée est nulle ou alignée.',
        polygon: geometry,
      };
    }

    return {
      valid: true,
      polygon: geometry,
    };
  } catch {
    return {
      valid: false,
      reason: 'Géométrie invalide ou impossible à trianguler.',
    };
  }
}

/**
 * Calcule la surface géodésique (m² et ha), le périmètre (m) et le centroïde WGS 84 avec Turf.js.
 */
export function computeParcelMetrics(vertices: LngLatTuple[]): ParcelComputedMetrics | null {
  const geometry = buildPolygonFromVertices(vertices);
  if (!geometry) return null;

  try {
    const feature = turf.polygon(geometry.coordinates);
    const areaSqm = turf.area(feature);
    const line = turf.polygonToLine(feature);
    const perimeterMeters = turf.length(line, { units: 'meters' });
    const centroidFeature = turf.centroid(feature);
    const [cx, cy] = centroidFeature.geometry.coordinates;

    return {
      areaSqm,
      areaHectares: areaSqm / 10000,
      perimeterMeters,
      centroid: [cx, cy],
    };
  } catch {
    return null;
  }
}

export function formatCoordinatePair(coord: LngLatTuple): string {
  const [lng, lat] = coord;
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}

export function formatHectares(ha: number): string {
  return `${new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  }).format(ha)} ha`;
}

export function formatPerimeter(meters: number): string {
  if (meters >= 1000) {
    return `${new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(meters / 1000)} km (${new Intl.NumberFormat('fr-FR', {
      maximumFractionDigits: 1,
    }).format(meters)} m)`;
  }
  return `${new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(meters)} m`;
}
