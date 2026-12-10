import { LandParcel, NiyaProject } from '../../types/niya';

/**
 * Interface préparatoire pour la future connexion au backend Python FastAPI + PostgreSQL/PostGIS.
 * Aucun appel réseau simulé n'est exécuté dans cette version.
 */
export interface FastApiConnectionConfig {
  baseUrl: string;
  apiVersion: 'v1';
}

export interface PostGisParcelPayload {
  id: string;
  project_id: string;
  name: string;
  srid: 4326;
  precision_status: LandParcel['precisionStatus'];
  geom_geojson: LandParcel['geometry'];
  area_sqm: number;
  area_hectares: number;
  perimeter_meters: number;
  centroid_lng_lat: [number, number];
  notes: string;
  created_at: string;
  updated_at: string;
}

export class FastApiClient {
  private readonly config: FastApiConnectionConfig;

  constructor(baseUrl: string) {
    this.config = {
      baseUrl: baseUrl.replace(/\/+$/, ''),
      apiVersion: 'v1',
    };
  }

  isConfigured(): boolean {
    return this.config.baseUrl.trim().length > 0;
  }

  getEndpointUrl(resource: 'projects' | 'geo/parcels' | 'engineering/jobs'): string {
    return `${this.config.baseUrl}/api/${this.config.apiVersion}/${resource}`;
  }

  async pingHealth(): Promise<{ reachable: false; reason: string }> {
    if (!this.isConfigured()) {
      return {
        reachable: false,
        reason: 'Aucune URL de serveur FastAPI configurée dans les paramètres.',
      };
    }

    return {
      reachable: false,
      reason: 'Le connecteur backend FastAPI sera activé lors de la phase d’intégration serveur.',
    };
  }

  toServerProjectDto(project: NiyaProject): Record<string, unknown> {
    return {
      id: project.id,
      name: project.name,
      construction_type: project.constructionType,
      location_label: project.location,
      land_area_sqm: project.landAreaSqm,
      estimated_budget_fcfa: project.estimatedBudgetFcfa,
      description: project.description,
      created_at: project.createdAt,
      updated_at: project.updatedAt,
    };
  }

  toPostGisParcelDto(parcel: LandParcel): PostGisParcelPayload {
    return {
      id: parcel.id,
      project_id: parcel.projectId,
      name: parcel.name,
      srid: 4326,
      precision_status: parcel.precisionStatus,
      geom_geojson: parcel.geometry,
      area_sqm: parcel.areaSqm,
      area_hectares: parcel.areaHectares,
      perimeter_meters: parcel.perimeterMeters,
      centroid_lng_lat: parcel.centroid,
      notes: parcel.notes,
      created_at: parcel.createdAt,
      updated_at: parcel.updatedAt,
    };
  }
}
