import { useState, useEffect, useCallback } from 'react';
import { CreateProjectInput, NiyaProject } from '../types/niya';
import { storageAdapter } from '../services/storage/LocalStorageAdapter';

export function useProjects() {
  const [projects, setProjects] = useState<NiyaProject[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await storageAdapter.listProjects();
      setProjects(list);
    } catch {
      setError('Impossible de charger les projets enregistrés localement.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const createProject = useCallback(async (input: CreateProjectInput): Promise<NiyaProject> => {
    const created = await storageAdapter.createProject(input);
    setProjects((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateProject = useCallback(
    async (id: string, patch: Partial<CreateProjectInput>): Promise<NiyaProject | null> => {
      const updated = await storageAdapter.updateProject(id, patch);
      if (updated) {
        setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
      }
      return updated;
    },
    []
  );

  const deleteProject = useCallback(async (id: string): Promise<boolean> => {
    const removed = await storageAdapter.deleteProject(id);
    if (removed) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
    }
    return removed;
  }, []);

  return {
    projects,
    isLoading,
    error,
    createProject,
    updateProject,
    deleteProject,
    reloadProjects: loadProjects,
  };
}
