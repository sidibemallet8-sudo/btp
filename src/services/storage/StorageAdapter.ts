import {
  CreateParcelInput,
  CreateProjectInput,
  LandParcel,
  NiyaProject,
  NiyaUserSettings,
} from '../../types/niya';

/**
 * Contrat d'abstraction pour la persistance des données NIYA.
 * Permet de remplacer localStorage par une API Python FastAPI / PostgreSQL/PostGIS
 * sans modifier les composants d'interface.
 */
export interface StorageAdapter {
  listProjects(): Promise<NiyaProject[]>;
  getProjectById(id: string): Promise<NiyaProject | null>;
  createProject(input: CreateProjectInput): Promise<NiyaProject>;
  updateProject(id: string, patch: Partial<CreateProjectInput>): Promise<NiyaProject | null>;
  deleteProject(id: string): Promise<boolean>;

  listParcels(): Promise<LandParcel[]>;
  listParcelsByProject(projectId: string): Promise<LandParcel[]>;
  createParcel(input: CreateParcelInput): Promise<LandParcel>;
  updateParcel(id: string, patch: Partial<CreateParcelInput>): Promise<LandParcel | null>;
  deleteParcel(id: string): Promise<boolean>;

  getSettings(): Promise<NiyaUserSettings>;
  saveSettings(settings: NiyaUserSettings): Promise<NiyaUserSettings>;
}
