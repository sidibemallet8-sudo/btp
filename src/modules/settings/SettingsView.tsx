import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { USER_ROLES, WEST_AFRICA_LOCATIONS } from '../../config/modules';
import { FastApiClient } from '../../services/api/FastApiClient';
import { NiyaUserSettings, UserRole } from '../../types/niya';

interface SettingsViewProps {
  settings: NiyaUserSettings;
  onSaveSettings: (next: NiyaUserSettings) => Promise<NiyaUserSettings>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
}) => {
  const [formState, setFormState] = useState<NiyaUserSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setFormState(settings);
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings(formState);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  const apiClient = new FastApiClient(formState.fastApiEndpoint);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Paramètres</h1>
        <p className="text-sm text-slate-600 mt-1">
          Configurez votre profil professionnel, votre zone géographique par défaut et la préparation de votre environnement technique.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8"
      >
        {savedNotice && (
          <div
            role="status"
            className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50 text-sm text-emerald-800"
          >
            Préférences enregistrées localement.
          </div>
        )}

        {/* Profil Professionnel */}
        <section className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Profil professionnel</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Utilisé pour personnaliser votre espace de travail et vos futurs documents de projet.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="user-fullname" className="block text-sm font-medium text-slate-800 mb-1.5">
                Nom complet
              </label>
              <input
                id="user-fullname"
                type="text"
                value={formState.fullName}
                onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                placeholder="Ex. : Amadou Diallo"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label htmlFor="user-role" className="block text-sm font-medium text-slate-800 mb-1.5">
                Rôle principal
              </label>
              <select
                id="user-role"
                value={formState.role}
                onChange={(e) =>
                  setFormState({ ...formState, role: e.target.value as UserRole })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              >
                {USER_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="user-org" className="block text-sm font-medium text-slate-800 mb-1.5">
                Cabinet / Entreprise
              </label>
              <input
                id="user-org"
                type="text"
                value={formState.organization}
                onChange={(e) => setFormState({ ...formState, organization: e.target.value })}
                placeholder="Optionnel"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label htmlFor="user-region" className="block text-sm font-medium text-slate-800 mb-1.5">
                Localisation par défaut
              </label>
              <input
                id="user-region"
                type="text"
                list="settings-region-list"
                value={formState.defaultRegion}
                onChange={(e) =>
                  setFormState({ ...formState, defaultRegion: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              />
              <datalist id="settings-region-list">
                {WEST_AFRICA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
          </div>
        </section>

        {/* Unités & Devise */}
        <section className="pt-6 border-t border-slate-200 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Standards de projet (v1)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Paramètres appliqués aux fiches projets pour le Mali et l’Afrique de l’Ouest.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
              <p className="text-xs text-slate-500">Système de mesure</p>
              <p className="font-medium text-slate-900 mt-1">Métrique (m, m²)</p>
            </div>
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
              <p className="text-xs text-slate-500">Devise budgétaire</p>
              <p className="font-medium text-slate-900 mt-1 font-mono-tabular">
                FCFA (Franc CFA)
              </p>
            </div>
          </div>
        </section>

        {/* Backend Future Config */}
        <section className="pt-6 border-t border-slate-200 space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Préparation Backend (Python FastAPI / PostgreSQL-PostGIS)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dans cette version 1, vos projets sont enregistrés localement dans le navigateur. Ce champ prépare la future connexion à votre serveur API.
            </p>
          </div>

          <div>
            <label htmlFor="fastapi-url" className="block text-sm font-medium text-slate-800 mb-1.5">
              URL cible du futur serveur FastAPI (optionnel)
            </label>
            <input
              id="fastapi-url"
              type="url"
              value={formState.fastApiEndpoint}
              onChange={(e) =>
                setFormState({ ...formState, fastApiEndpoint: e.target.value })
              }
              placeholder="https://api.votre-domaine.tld"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:border-blue-700"
            />
            <p className="text-xs text-slate-500 mt-1.5 font-mono-tabular">
              {apiClient.isConfigured()
                ? `Endpoint cible préparé : ${apiClient.getEndpointUrl('projects')}`
                : 'Stockage actif : LocalStorageAdapter (navigateur)'}
            </p>
          </div>
        </section>

        <div className="pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Enregistrer les préférences</span>
          </button>
        </div>
      </form>
    </div>
  );
};
