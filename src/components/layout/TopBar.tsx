import React from 'react';
import { Menu, Plus, FolderKanban } from 'lucide-react';
import { getModuleById } from '../../config/modules';
import { WorkspaceRoute } from '../../types/niya';

interface TopBarProps {
  currentRoute: WorkspaceRoute;
  selectedProjectName?: string;
  onOpenMobileMenu: () => void;
  onNavigate: (route: WorkspaceRoute) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentRoute,
  selectedProjectName,
  onOpenMobileMenu,
  onNavigate,
}) => {
  const getBreadcrumbLabel = (): string => {
    if (currentRoute === 'projects') return 'Mes projets';
    if (currentRoute === 'projects/new') return 'Mes projets / Nouveau projet';
    if (currentRoute === 'projects/detail') {
      return selectedProjectName ? `Mes projets / ${selectedProjectName}` : 'Mes projets / Détail';
    }
    return getModuleById(currentRoute).name;
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6 sticky top-0 z-20 shrink-0">
      {/* Left: Mobile drawer button + Contextual Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
          aria-label="Ouvrir le menu de navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-slate-500 hover:text-slate-900 font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            NIYA
          </button>
          <span className="text-slate-300 shrink-0" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-slate-900 truncate">
            {getBreadcrumbLabel()}
          </span>
        </div>
      </div>

      {/* Right: Single Primary Action */}
      <div className="flex items-center shrink-0">
        {currentRoute === 'projects/new' ? (
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FolderKanban className="w-4 h-4 shrink-0" />
            <span>Mes projets</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('projects/new')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Nouveau projet</span>
          </button>
        )}
      </div>
    </header>
  );
};
