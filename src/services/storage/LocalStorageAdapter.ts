import {
  CreateParcelInput,
  CreateProjectInput,
  LandParcel,
  NiyaProject,
  NiyaUserSettings,
} from '../../types/niya';
import { StorageAdapter } from './StorageAdapter';

const PROJECTS_STORAGE_KEY = 'niya_v1_projects';
const PARCELS_STORAGE_KEY = 'niya_v2_parcels';
const SETTINGS_STORAGE_KEY = 'niya_v1_settings';

export const DEFAULT_USER_SETTINGS: NiyaUserSettings = {
  fullName: '',
  role: 'Architecte',
  organization: '',
  defaultRegion: 'Bamako, Mali',
  measurementUnit: 'metric',
  currency: 'FCFA',
  fastApiEndpoint: '',
};

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function readProjectsSync(): NiyaProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeProjectsSync(projects: NiyaProject[]): void {
  localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
}

function readParcelsSync(): LandParcel[] {
  try {
    const raw = localStorage.getItem(PARCELS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeParcelsSync(parcels: LandParcel[]): void {
  localStorage.setItem(PARCELS_STORAGE_KEY, JSON.stringify(parcels));
}

export class LocalStorageAdapter implements StorageAdapter {
  async listProjects(): Promise<NiyaProject[]> {
    return readProjectsSync().sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getProjectById(id: string): Promise<NiyaProject | null> {
    const projects = readProjectsSync();
    return projects.find((p) => p.id === id) ?? null;
  }

  async createProject(input: CreateProjectInput): Promise<NiyaProject> {
    const now = new Date().toISOString();
    const project: NiyaProject = {
      id: generateId('proj'),
      name: input.name.trim(),
      constructionType: input.constructionType,
      location: input.location.trim(),
      landAreaSqm: input.landAreaSqm,
      estimatedBudgetFcfa: input.estimatedBudgetFcfa,
      description: input.description.trim(),
      createdAt: now,
      updatedAt: now,
    };

    const existing = readProjectsSync();
    writeProjectsSync([project, ...existing]);
    return project;
  }

  async updateProject(
    id: string,
    patch: Partial<CreateProjectInput>
  ): Promise<NiyaProject | null> {
    const projects = readProjectsSync();
    const index = projects.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const updated: NiyaProject = {
      ...projects[index],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    projects[index] = updated;
    writeProjectsSync(projects);
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    const projects = readProjectsSync();
    const filtered = projects.filter((p) => p.id !== id);
    if (filtered.length === projects.length) return false;
    writeProjectsSync(filtered);

    // Nettoyage des parcelles associées au projet supprimé
    const parcels = readParcelsSync().filter((parcel) => parcel.projectId !== id);
    writeParcelsSync(parcels);

    return true;
  }

  async listParcels(): Promise<LandParcel[]> {
    return readParcelsSync().sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async listParcelsByProject(projectId: string): Promise<LandParcel[]> {
    const all = await this.listParcels();
    return all.filter((p) => p.projectId === projectId);
  }

  async createParcel(input: CreateParcelInput): Promise<LandParcel> {
    const now = new Date().toISOString();
    const parcel: LandParcel = {
      id: generateId('parcel'),
      projectId: input.projectId,
      name: input.name.trim(),
      coordinateSystem: 'EPSG:4326 (WGS 84)',
      precisionStatus: 'estimation-cartographique',
      vertices: input.vertices,
      geometry: input.geometry,
      areaSqm: input.areaSqm,
      areaHectares: input.areaHectares,
      perimeterMeters: input.perimeterMeters,
      centroid: input.centroid,
      notes: input.notes.trim(),
      createdAt: now,
      updatedAt: now,
    };

    const existing = readParcelsSync();
    writeParcelsSync([parcel, ...existing]);
    return parcel;
  }

  async updateParcel(
    id: string,
    patch: Partial<CreateParcelInput>
  ): Promise<LandParcel | null> {
    const parcels = readParcelsSync();
    const index = parcels.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const updated: LandParcel = {
      ...parcels[index],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    parcels[index] = updated;
    writeParcelsSync(parcels);
    return updated;
  }

  async deleteParcel(id: string): Promise<boolean> {
    const parcels = readParcelsSync();
    const filtered = parcels.filter((p) => p.id !== id);
    if (filtered.length === parcels.length) return false;
    writeParcelsSync(filtered);
    return true;
  }

  async getSettings(): Promise<NiyaUserSettings> {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return DEFAULT_USER_SETTINGS;
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_USER_SETTINGS, ...parsed };
    } catch {
      return DEFAULT_USER_SETTINGS;
    }
  }

  async saveSettings(settings: NiyaUserSettings): Promise<NiyaUserSettings> {
    const normalized: NiyaUserSettings = {
      ...DEFAULT_USER_SETTINGS,
      ...settings,
    };
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  }
}

export const storageAdapter: StorageAdapter = new LocalStorageAdapter();
