import { useCallback, useEffect, useState } from 'react';
import { storageAdapter } from '../services/storage/LocalStorageAdapter';
import { CreateParcelInput, LandParcel } from '../types/niya';

export function useParcels() {
  const [parcels, setParcels] = useState<LandParcel[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadParcels = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await storageAdapter.listParcels();
      setParcels(list);
    } catch {
      setError('Impossible de charger les parcelles enregistrées localement.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadParcels();
  }, [loadParcels]);

  const createParcel = useCallback(async (input: CreateParcelInput): Promise<LandParcel> => {
    const created = await storageAdapter.createParcel(input);
    setParcels((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateParcel = useCallback(
    async (id: string, patch: Partial<CreateParcelInput>): Promise<LandParcel | null> => {
      const updated = await storageAdapter.updateParcel(id, patch);
      if (updated) {
        setParcels((prev) => prev.map((p) => (p.id === id ? updated : p)));
      }
      return updated;
    },
    []
  );

  const deleteParcel = useCallback(async (id: string): Promise<boolean> => {
    const removed = await storageAdapter.deleteParcel(id);
    if (removed) {
      setParcels((prev) => prev.filter((p) => p.id !== id));
    }
    return removed;
  }, []);

  return {
    parcels,
    isLoading,
    error,
    createParcel,
    updateParcel,
    deleteParcel,
    reloadParcels: loadParcels,
  };
}
