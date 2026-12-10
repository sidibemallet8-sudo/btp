import React, { useState } from 'react';
import { WorkspaceRoute } from '../../types/niya';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppShellProps {
  currentRoute: WorkspaceRoute;
  projectsCount: number;
  selectedProjectName?: string;
  onNavigate: (route: WorkspaceRoute) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentRoute,
  projectsCount,
  selectedProjectName,
  onNavigate,
  children,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      <Sidebar
        currentRoute={currentRoute}
        projectsCount={projectsCount}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onNavigate={onNavigate}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          currentRoute={currentRoute}
          selectedProjectName={selectedProjectName}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onNavigate={onNavigate}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
