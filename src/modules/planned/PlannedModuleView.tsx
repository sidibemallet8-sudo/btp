import React from 'react';
import { ArrowLeft, FolderKanban, Info, Plus } from 'lucide-react';
import { ModuleDescriptor, WorkspaceRoute } from '../../types/niya';
import { MODULE_ICONS } from '../../utils/moduleIcons';

interface PlannedModuleViewProps {
  moduleInfo: ModuleDescriptor;
  projectsCount: number;
  onNavigate: (route: WorkspaceRoute) => void;
}

export const PlannedModuleView: React.FC<PlannedModuleViewProps> = ({
  moduleInfo,
  projectsCount,
  onNavigate,
}) => {
  const Icon = MODULE_ICONS[moduleInfo.id];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l’accueil</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500">
                  {moduleInfo.domain} · Module en préparation (non actif en v1)
                </p>
                <h1 className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">
                  {moduleInfo.name}
                </h1>
              </div>
            </div>
          </div>

          {/* Honest status notice */}
          <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/70 flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-950 space-y-1">
              <p className="font-medium">
                Module en cours d’architecture — Non opérationnel dans cette première version
              </p>
              <p className="text-amber-900/90 leading-relaxed">
                Conformément au périmètre de la v1, ce module présente uniquement son rôle fonctionnel et ses fondations techniques. Aucune simulation de calcul, carte fictive ou donnée technique inventée n’est affichée.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-900">Rôle du module</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {moduleInfo.description}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="border border-slate-200 rounded-lg p-5 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Capacités prévues
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {moduleInfo.plannedCapabilities.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-tabular text-xs text-blue-700 mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-slate-200 rounded-lg p-5 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Socle technique préparé
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {moduleInfo.technicalFoundation.map((tech, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-slate-400" aria-hidden="true">
                      —
                    </span>
                    <span>{tech}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Real working navigation actions */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('projects/new')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Créer un projet</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <FolderKanban className="w-4 h-4 shrink-0" />
              <span>Voir mes projets ({projectsCount})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
