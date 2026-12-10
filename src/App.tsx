import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { getModuleById, NIYA_MODULES } from './config/modules';
import { useParcels } from './hooks/useParcels';
import { useProjects } from './hooks/useProjects';
import { useSettings } from './hooks/useSettings';
import { NiyaGeoView } from './modules/geo/NiyaGeoView';
import { HomeDashboardView } from './modules/home/HomeDashboardView';
import { PlannedModuleView } from './modules/planned/PlannedModuleView';
import { ProjectCreateView } from './modules/projects/ProjectCreateView';
import { ProjectDetailView } from './modules/projects/ProjectDetailView';
import { ProjectsListView } from './modules/projects/ProjectsListView';
import { SettingsView } from './modules/settings/SettingsView';
import { ModuleId, WorkspaceRoute } from './types/niya';

interface ParsedHash {
  route: WorkspaceRoute;
  projectId: string | null;
}

const VALID_MODULE_IDS = new Set<string>(NIYA_MODULES.map((m) => m.id));

function parseHash(): ParsedHash {
  const raw = window.location.hash.replace(/^#/, '').trim();
  if (!raw || raw === 'home') {
    return { route: 'home', projectId: null };
  }
  if (raw === 'projects') {
    return { route: 'projects', projectId: null };
  }
  if (raw === 'projects/new') {
    return { route: 'projects/new', projectId: null };
  }
  if (raw.startsWith('projects/detail/')) {
    const id = raw.slice('projects/detail/'.length).trim();
    if (id) return { route: 'projects/detail', projectId: id };
    return { route: 'projects', projectId: null };
  }
  if (VALID_MODULE_IDS.has(raw)) {
    return { route: raw as ModuleId, projectId: null };
  }
  return { route: 'home', projectId: null };
}

export default function App() {
  const [navState, setNavState] = useState<ParsedHash>(() => parseHash());
  const [geoTargetProjectId, setGeoTargetProjectId] = useState<string | null>(null);

  const { projects, createProject, updateProject, deleteProject } = useProjects();
  const {
    parcels,
    createParcel,
    updateParcel,
    deleteParcel,
    reloadParcels,
  } = useParcels();
  const { settings, saveSettings } = useSettings();

  useEffect(() => {
    const onHashChange = () => {
      setNavState(parseHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (route: WorkspaceRoute, projectId?: string) => {
    if (route === 'projects/detail' && projectId) {
      window.location.hash = `projects/detail/${projectId}`;
      setNavState({ route: 'projects/detail', projectId });
    } else {
      window.location.hash = route;
      setNavState({ route, projectId: null });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenGeoForProject = (projectId: string) => {
    setGeoTargetProjectId(projectId);
    navigate('geo');
  };

  const handleDeleteProject = async (id: string) => {
    const ok = await deleteProject(id);
    if (ok) {
      await reloadParcels();
    }
    return ok;
  };

  const selectedProject = useMemo(() => {
    if (navState.route !== 'projects/detail' || !navState.projectId) return null;
    return projects.find((p) => p.id === navState.projectId) ?? null;
  }, [navState, projects]);

  const selectedProjectParcels = useMemo(() => {
    if (!selectedProject) return [];
    return parcels.filter((p) => p.projectId === selectedProject.id);
  }, [parcels, selectedProject]);

  const renderContent = () => {
    if (navState.route === 'home') {
      return (
        <HomeDashboardView
          projects={projects}
          settings={settings}
          onNavigate={(r) => navigate(r)}
          onSelectProject={(id) => navigate('projects/detail', id)}
        />
      );
    }

    if (navState.route === 'projects') {
      return (
        <ProjectsListView
          projects={projects}
          onCreateNew={() => navigate('projects/new')}
          onSelectProject={(id) => navigate('projects/detail', id)}
          onDeleteProject={handleDeleteProject}
        />
      );
    }

    if (navState.route === 'projects/new') {
      return (
        <ProjectCreateView
          defaultLocation={settings.defaultRegion}
          onCreateProject={createProject}
          onCancel={() => navigate(projects.length > 0 ? 'projects' : 'home')}
          onSuccess={(created) => navigate('projects/detail', created.id)}
        />
      );
    }

    if (navState.route === 'projects/detail') {
      if (!selectedProject) {
        return (
          <ProjectsListView
            projects={projects}
            onCreateNew={() => navigate('projects/new')}
            onSelectProject={(id) => navigate('projects/detail', id)}
            onDeleteProject={handleDeleteProject}
          />
        );
      }
      return (
        <ProjectDetailView
          project={selectedProject}
          parcels={selectedProjectParcels}
          onBack={() => navigate('projects')}
          onUpdateProject={updateProject}
          onDeleteProject={handleDeleteProject}
          onOpenModule={(modId) => navigate(modId)}
          onOpenGeoForProject={handleOpenGeoForProject}
        />
      );
    }

    if (navState.route === 'geo') {
      return (
        <NiyaGeoView
          projects={projects}
          parcels={parcels}
          initialProjectId={geoTargetProjectId}
          onCreateParcel={createParcel}
          onUpdateParcel={updateParcel}
          onDeleteParcel={deleteParcel}
          onNavigateToCreateProject={() => navigate('projects/new')}
        />
      );
    }

    if (navState.route === 'settings') {
      return <SettingsView settings={settings} onSaveSettings={saveSettings} />;
    }

    const plannedModule = getModuleById(navState.route);
    return (
      <PlannedModuleView
        moduleInfo={plannedModule}
        projectsCount={projects.length}
        onNavigate={(r) => navigate(r)}
      />
    );
  };

  return (
    <AppShell
      currentRoute={navState.route}
      projectsCount={projects.length}
      selectedProjectName={selectedProject?.name}
      onNavigate={(r) => navigate(r)}
    >
      {renderContent()}
    </AppShell>
  );
}
