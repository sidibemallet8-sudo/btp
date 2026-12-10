import React, { useMemo, useState } from 'react';
import { FolderKanban, Plus, Search, Trash2 } from 'lucide-react';
import { CONSTRUCTION_TYPES } from '../../config/modules';
import { NiyaProject } from '../../types/niya';
import { formatAreaSqm, formatFcfa, formatShortDate } from '../../utils/formatters';
import { EmptyState } from '../../components/ui/EmptyState';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

interface ProjectsListViewProps {
  projects: NiyaProject[];
  onCreateNew: () => void;
  onSelectProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => Promise<boolean>;
}

export const ProjectsListView: React.FC<ProjectsListViewProps> = ({
  projects,
  onCreateNew,
  onSelectProject,
  onDeleteProject,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('Tous');
  const [projectPendingDelete, setProjectPendingDelete] = useState<NiyaProject | null>(null);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesType =
        selectedType === 'Tous' || project.constructionType === selectedType;
      const matchesQuery =
        !query ||
        project.name.toLowerCase().includes(query) ||
        project.location.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });
  }, [projects, searchQuery, selectedType]);

  const handleConfirmDelete = async () => {
    if (!projectPendingDelete) return;
    await onDeleteProject(projectPendingDelete.id);
    setProjectPendingDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Mes projets</h1>
          <p className="text-sm text-slate-600 mt-1">
            Consultez, filtrez et administrez vos projets de construction enregistrés.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Créer un projet</span>
        </button>
      </div>

      {/* Empty global state */}
      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Vous n’avez pas encore de projet"
          description="Aucun projet factice n’est pré-rempli. Créez votre premier projet de construction pour démarrer votre dossier."
          actionLabel="Créer un projet"
          onAction={onCreateNew}
        />
      ) : (
        <>
          {/* Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher par nom ou localisation..."
                className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              <select
                aria-label="Filtrer par type de construction"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:border-blue-700"
              >
                <option value="Tous">Tous les types ({projects.length})</option>
                {CONSTRUCTION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Filtered Empty State */}
          {filteredProjects.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Aucun projet ne correspond à votre recherche"
              description="Modifiez vos critères de recherche ou réinitialisez les filtres pour afficher vos projets."
              actionLabel="Réinitialiser les filtres"
              onAction={() => {
                setSearchQuery('');
                setSelectedType('Tous');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project.id)}
                        className="text-left group cursor-pointer"
                      >
                        <p className="text-xs text-slate-500">
                          {project.constructionType} · {project.location}
                        </p>
                        <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-700 transition-colors mt-1">
                          {project.name}
                        </h3>
                      </button>

                      <button
                        type="button"
                        onClick={() => setProjectPendingDelete(project)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                        aria-label={`Supprimer ${project.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 text-slate-600 font-mono-tabular">
                      <span>{formatAreaSqm(project.landAreaSqm)}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-medium text-slate-900">
                        {formatFcfa(project.estimatedBudgetFcfa)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 font-mono-tabular">
                        {formatShortDate(project.updatedAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectProject(project.id)}
                        className="font-medium text-blue-700 hover:text-blue-800 cursor-pointer whitespace-nowrap"
                      >
                        Ouvrir →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(projectPendingDelete)}
        title="Supprimer ce projet ?"
        message={
          projectPendingDelete
            ? `Le projet « ${projectPendingDelete.name} » sera définitivement supprimé de votre espace local.`
            : ''
        }
        confirmLabel="Supprimer"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setProjectPendingDelete(null)}
      />
    </div>
  );
};
