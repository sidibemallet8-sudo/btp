export type ModuleId =
  | 'home'
  | 'geo'
  | 'architect'
  | '3d'
  | 'ai'
  | 'engineering'
  | 'geoengineering'
  | 'cost'
  | 'documents'
  | 'settings';

export type WorkspaceRoute =
  | ModuleId
  | 'projects'
  | 'projects/new'
  | 'projects/detail';

export type ConstructionType =
  | 'Résidentiel individuel'
  | 'Immeuble collectif'
  | 'Commercial & Bureaux'
  | 'Équipement public'
  | 'Industriel & Logistique'
  | 'Génie civil & Infrastructure';

export type UserRole =
  | 'Particulier / Maître d’ouvrage'
  | 'Architecte'
  | 'Ingénieur BTP / Structure'
  | 'Promoteur immobilier'
  | 'Entrepreneur / Conducteur de travaux';

export interface NiyaProject {
  id: string;
  name: string;
  constructionType: ConstructionType;
  location: string;
  landAreaSqm: number | null;
  estimatedBudgetFcfa: number | null;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  name: string;
  constructionType: ConstructionType;
  location: string;
  landAreaSqm: number | null;
  estimatedBudgetFcfa: number | null;
  description: string;
}

export interface NiyaUserSettings {
  fullName: string;
  role: UserRole;
  organization: string;
  defaultRegion: string;
  measurementUnit: 'metric';
  currency: 'FCFA';
  fastApiEndpoint: string;
}

export interface ModuleDescriptor {
  id: ModuleId;
  name: string;
  shortLabel: string;
  domain: string;
  status: 'active' | 'planned';
  summary: string;
  description: string;
  plannedCapabilities: string[];
  technicalFoundation: string[];
}

/**
 * Coordonnée WGS 84 / EPSG:4326 au format GeoJSON [longitude, latitude].
 */
export type LngLatTuple = [number, number];

export interface GeoJSONPolygonGeometry {
  type: 'Polygon';
  coordinates: LngLatTuple[][];
}

export type ParcelPrecisionStatus =
  | 'estimation-cartographique'
  | 'releve-topographique-certifie';

export type BasemapProviderId = 'osm-standard' | 'satellite-unconfigured';

export interface BasemapProviderConfig {
  id: BasemapProviderId;
  label: string;
  available: boolean;
  attribution: string;
  note?: string;
}

export interface LandParcel {
  id: string;
  projectId: string;
  name: string;
  coordinateSystem: 'EPSG:4326 (WGS 84)';
  precisionStatus: ParcelPrecisionStatus;
  vertices: LngLatTuple[];
  geometry: GeoJSONPolygonGeometry;
  areaSqm: number;
  areaHectares: number;
  perimeterMeters: number;
  centroid: LngLatTuple;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateParcelInput {
  projectId: string;
  name: string;
  vertices: LngLatTuple[];
  geometry: GeoJSONPolygonGeometry;
  areaSqm: number;
  areaHectares: number;
  perimeterMeters: number;
  centroid: LngLatTuple;
  notes: string;
}

export interface GeoSearchResult {
  placeId: string;
  displayName: string;
  lat: number;
  lon: number;
  category: string;
  type: string;
  countryCode?: string;
  boundingBox?: [number, number, number, number];
}
