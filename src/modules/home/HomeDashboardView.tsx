import React from 'react';
import { ArrowRight, FolderKanban, Plus } from 'lucide-react';
import { NIYA_MODULES } from '../../config/modules';
import { NiyaProject, NiyaUserSettings, WorkspaceRoute } from '../../types/niya';
import { MODULE_ICONS } from '../../utils/moduleIcons';
import { formatAreaSqm, formatFcfa, formatShortDate } from '../../utils/formatters';
import { EmptyState } from '../../components/ui/EmptyState';
import { ArchitecturalDiagram } from './ArchitecturalDiagram';

interface HomeDashboardViewProps {
  projects: NiyaProject[];
  settings: NiyaUserSettings;
  onNavigate: (route: WorkspaceRoute) => void;
  onSelectProject: (projectId: string) => void;
}

export const HomeDashboardView: React.FC<HomeDashboardViewProps> = ({
  projects,
  settings,
  onNavigate,
  onSelectProject,
}) => {
  const businessModules = NIYA_MODULES.filter(
    (m) => m.id !== 'home' && m.id !== 'settings'
  );

  // Real aggregations strictly from user-created projects
  const totalProjects = projects.length;
  const knownAreaProjects = projects.filter(
    (p) => typeof p.landAreaSqm === 'number' && p.landAreaSqm > 0
  );
  const totalLandArea = knownAreaProjects.reduce(
    (acc, p) => acc + (p.landAreaSqm ?? 0),
    0
  );
  const knownBudgetProjects = projects.filter(
    (p) => typeof p.estimatedBudgetFcfa === 'number' && p.estimatedBudgetFcfa > 0
  );
  const totalBudgetFcfa = knownBudgetProjects.reduce(
    (acc, p) => acc + (p.estimatedBudgetFcfa ?? 0),
    0
  );

  const recentProjects = projects.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* 1. Welcome & Platform Overview */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-blue-700 tracking-wide">
                NIYA · Plateforme de conception &amp; préparation BTP
                {settings.defaultRegion ? ` · ${settings.defaultRegion}` : ''}
              </p>

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-snug text-balance">
                {settings.fullName
                  ? `Bienvenue, ${settings.fullName}. Préparez vos projets de construction avec précision.`
                  : 'Préparez et structurez vos projets de construction depuis une plateforme unifiée.'}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                NIYA rassemble les fondations nécessaires aux particuliers, architectes, ingénieurs et professionnels du BTP au Mali, en Afrique de l’Ouest et à l’international pour cadrer un projet avant son passage en étude technique et chantier.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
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
                <span>Consulter mes projets</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ArchitecturalDiagram />
          </div>
        </div>
      </section>

      {/* 2. Real Portfolio Summary (Zero fake data) */}
      <section aria-label="Synthèse de vos projets">
        <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Projets enregistrés</p>
            <p className="text-2xl font-bold text-slate-900 mt-1.5 font-mono-tabular">
              {totalProjects}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {totalProjects === 0
                ? 'Aucun dossier créé dans cet espace'
                : 'Dossiers conservés localement'}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Surface foncière cumulée</p>
            <p className="text-2xl font-bold text-slate-900 mt-1.5 font-mono-tabular">
              {knownAreaProjects.length > 0 ? formatAreaSqm(totalLandArea) : '—'}
            </p>
            <p className="text-xs text-slate-500 mt-1 font-mono-tabular">
              {knownAreaProjects.length > 0
                ? `Sur ${knownAreaProjects.length} projet${knownAreaProjects.length > 1 ? 's' : ''} renseigné${knownAreaProjects.length > 1 ? 's' : ''}`
                : 'Aucune surface renseignée'}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Budget prévisionnel cumulé</p>
            <p className="text-2xl font-bold text-slate-900 mt-1.5 font-mono-tabular">
              {knownBudgetProjects.length > 0 ? formatFcfa(totalBudgetFcfa) : '—'}
            </p>
            <p className="text-xs text-slate-500 mt-1 font-mono-tabular">
              {knownBudgetProjects.length > 0
                ? `Sur ${knownBudgetProjects.length} projet${knownBudgetProjects.length > 1 ? 's' : ''} chiffré${knownBudgetProjects.length > 1 ? 's' : ''}`
                : 'Aucun budget saisi'}
            </p>
          </div>
        </div>
      </section>

      {/* 3. User Projects Overview / Explicit Empty State */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Vos projets récents</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Seuls les projets que vous avez créés apparaissent dans cet espace.
            </p>
          </div>
          {totalProjects > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap cursor-pointer"
            >
              Voir tout ({totalProjects})
            </button>
          )}
        </div>

        {recentProjects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="Aucun projet enregistré pour le moment"
            description="Commencez par renseigner les paramètres de base de votre premier projet : type de construction, localisation, surface du terrain et budget prévisionnel en FCFA."
            actionLabel="Créer mon premier projet"
            onAction={() => onNavigate('projects/new')}
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 px-4">Nom du projet</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Localisation</th>
                    <th className="py-3 px-4 text-right">Surface</th>
                    <th className="py-3 px-4 text-right">Budget estimé</th>
                    <th className="py-3 px-4 text-right">Mise à jour</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {recentProjects.map((project) => (
                    <tr
                      key={project.id}
                      onClick={() => onSelectProject(project.id)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-medium text-slate-900">
                        {project.name}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {project.constructionType}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{project.location}</td>
                      <td className="py-3.5 px-4 text-right text-slate-700 font-mono-tabular whitespace-nowrap">
                        {formatAreaSqm(project.landAreaSqm)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-slate-900 font-medium font-mono-tabular whitespace-nowrap">
                        {formatFcfa(project.estimatedBudgetFcfa)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-slate-500 font-mono-tabular whitespace-nowrap">
                        {formatShortDate(project.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* 4. Modular Platform Directory */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Architecture des modules NIYA</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Gérez vos projets et délimitez vos parcelles dans NIYA GEO. Les modules marqués « En préparation » présentent le périmètre fonctionnel prévu pour les prochaines phases.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {businessModules.map((mod) => {
            const Icon = MODULE_ICONS[mod.id];
            const isActive = mod.status === 'active';
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                        isActive
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={`text-[11px] font-mono-tabular ${
                        isActive ? 'text-blue-700 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {isActive ? 'Actif' : 'En préparation'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{mod.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{mod.domain}</p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{mod.summary}</p>
                </div>

                <span className="text-xs font-medium text-blue-700 inline-flex items-center gap-1">
                  <span>{isActive ? 'Ouvrir le module' : 'Voir la présentation'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
