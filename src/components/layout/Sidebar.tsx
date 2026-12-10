import React from 'react';
import { FolderKanban, Plus, X } from 'lucide-react';
import { NIYA_MODULES } from '../../config/modules';
import { ModuleId, WorkspaceRoute } from '../../types/niya';
import { MODULE_ICONS } from '../../utils/moduleIcons';
import { NiyaLogo } from '../brand/NiyaLogo';

interface SidebarProps {
  currentRoute: WorkspaceRoute;
  projectsCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onNavigate: (route: WorkspaceRoute) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  projectsCount,
  isOpenMobile,
  onCloseMobile,
  onNavigate,
}) => {
  const activeBusinessModules = NIYA_MODULES.filter(
    (m) => m.id !== 'home' && m.id !== 'settings' && m.status === 'active'
  );
  const plannedBusinessModules = NIYA_MODULES.filter(
    (m) => m.id !== 'home' && m.id !== 'settings' && m.status === 'planned'
  );

  const handleSelect = (route: WorkspaceRoute) => {
    onNavigate(route);
    onCloseMobile();
  };

  const isRouteActive = (route: WorkspaceRoute) => {
    if (route === 'projects' && currentRoute === 'projects/detail') return true;
    return currentRoute === route;
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[280px] select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="text-left focus-visible:outline-2 focus-visible:outline-blue-700 rounded cursor-pointer"
        >
          <NiyaLogo />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          aria-label="Fermer le menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Navigation principale">
        {/* Core Workspace */}
        <div>
          <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider uppercase text-slate-400">
            Espace Projets
          </p>
          <div className="space-y-1">
            {(() => {
              const HomeIcon = MODULE_ICONS.home;
              const active = isRouteActive('home');
              return (
                <button
                  type="button"
                  onClick={() => handleSelect('home')}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <HomeIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">Accueil</span>
                  </span>
                </button>
              );
            })()}

            <button
              type="button"
              onClick={() => handleSelect('projects')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isRouteActive('projects')
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <FolderKanban className="w-4 h-4 shrink-0" />
                <span className="truncate">Mes projets</span>
              </span>
              <span
                className={`text-xs font-mono-tabular ${
                  isRouteActive('projects') ? 'text-slate-300' : 'text-slate-400'
                }`}
              >
                {projectsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelect('projects/new')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isRouteActive('projects/new')
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-700 hover:bg-blue-50'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Plus className="w-4 h-4 shrink-0" />
                <span className="truncate">Créer un projet</span>
              </span>
            </button>
          </div>
        </div>

        {/* Active Engineering Modules */}
        {activeBusinessModules.length > 0 && (
          <div>
            <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider uppercase text-slate-400">
              Modules actifs
            </p>
            <div className="space-y-1">
              {activeBusinessModules.map((mod) => {
                const Icon = MODULE_ICONS[mod.id as ModuleId];
                const active = isRouteActive(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleSelect(mod.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{mod.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Planned Modules */}
        <div>
          <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider uppercase text-slate-400">
            Modules prévus
          </p>
          <div className="space-y-1">
            {plannedBusinessModules.map((mod) => {
              const Icon = MODULE_ICONS[mod.id as ModuleId];
              const active = isRouteActive(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelect(mod.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white font-medium'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-normal'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{mod.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Bottom Settings Link */}
      <div className="p-3 border-t border-slate-200 shrink-0">
        {(() => {
          const SettingsIcon = MODULE_ICONS.settings;
          const active = isRouteActive('settings');
          return (
            <button
              type="button"
              onClick={() => handleSelect('settings')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <SettingsIcon className="w-4 h-4 shrink-0" />
              <span>Paramètres</span>
            </button>
          );
        })()}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
};
