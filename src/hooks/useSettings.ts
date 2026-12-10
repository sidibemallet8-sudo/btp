import { useState, useEffect, useCallback } from 'react';
import { NiyaUserSettings } from '../types/niya';
import { DEFAULT_USER_SETTINGS, storageAdapter } from '../services/storage/LocalStorageAdapter';

export function useSettings() {
  const [settings, setSettings] = useState<NiyaUserSettings>(DEFAULT_USER_SETTINGS);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    storageAdapter
      .getSettings()
      .then((loaded) => {
        if (active) {
          setSettings(loaded);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const saveSettings = useCallback(async (next: NiyaUserSettings): Promise<NiyaUserSettings> => {
    const saved = await storageAdapter.saveSettings(next);
    setSettings(saved);
    return saved;
  }, []);

  return {
    settings,
    isLoading,
    saveSettings,
  };
}
