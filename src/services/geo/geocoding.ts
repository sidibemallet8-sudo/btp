import { GeoSearchResult } from '../../types/niya';

export interface GeoSearchOptions {
  focusMaliAndWestAfrica?: boolean;
  signal?: AbortSignal;
}

export interface GeoSearchOutcome {
  results: GeoSearchResult[];
  errorMessage?: string;
}

interface NominatimItem {
  place_id: number | string;
  display_name: string;
  lat: string;
  lon: string;
  class?: string;
  type?: string;
  address?: {
    country_code?: string;
  };
  boundingbox?: [string, string, string, string];
}

/**
 * Recherche géographique via l'API publique OpenStreetMap Nominatim.
 * Gère les erreurs réseau, les quotas (HTTP 429) et ne fabrique aucun lieu fictif.
 */
export async function searchGeographicPlaces(
  query: string,
  options: GeoSearchOptions = {}
): Promise<GeoSearchOutcome> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return {
      results: [],
      errorMessage: 'Saisissez au moins 2 caractères pour lancer une recherche géographique.',
    };
  }

  const params = new URLSearchParams({
    q: trimmed,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '6',
    'accept-language': 'fr',
  });

  if (options.focusMaliAndWestAfrica) {
    // Priorise le Mali et les pays limitrophes d'Afrique de l'Ouest sans bloquer les autres résultats
    params.set('countrycodes', 'ml,sn,ci,bf,gn,ne,tg,bj,mr');
  }

  const url = `https://nominatim.openstreetmap.org/search?${params.toString()}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: options.signal,
    });

    if (response.status === 429) {
      return {
        results: [],
        errorMessage:
          'Limite de requêtes atteinte auprès du fournisseur OpenStreetMap Nominatim. Veuillez patienter quelques secondes avant de réessayer.',
      };
    }

    if (!response.ok) {
      return {
        results: [],
        errorMessage: `Le service de recherche géographique a répondu avec le code HTTP ${response.status}.`,
      };
    }

    const data = (await response.json()) as NominatimItem[];
    if (!Array.isArray(data) || data.length === 0) {
      return {
        results: [],
      };
    }

    const mapped: GeoSearchResult[] = data
      .map((item): GeoSearchResult | null => {
        const lat = Number(item.lat);
        const lon = Number(item.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

        let boundingBox: [number, number, number, number] | undefined;
        if (Array.isArray(item.boundingbox) && item.boundingbox.length === 4) {
          const south = Number(item.boundingbox[0]);
          const north = Number(item.boundingbox[1]);
          const west = Number(item.boundingbox[2]);
          const east = Number(item.boundingbox[3]);
          if ([south, north, west, east].every(Number.isFinite)) {
            boundingBox = [west, south, east, north];
          }
        }

        return {
          placeId: String(item.place_id),
          displayName: item.display_name,
          lat,
          lon,
          category: item.class || 'place',
          type: item.type || 'location',
          countryCode: item.address?.country_code?.toUpperCase(),
          boundingBox,
        };
      })
      .filter((x): x is GeoSearchResult => x !== null);

    return { results: mapped };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { results: [] };
    }
    return {
      results: [],
      errorMessage:
        'Impossible de joindre le service OpenStreetMap Nominatim. Vérifiez votre connexion réseau ou naviguez manuellement sur la carte.',
    };
  }
}
