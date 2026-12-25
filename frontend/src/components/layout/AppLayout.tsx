import React from 'react';
import { Outlet } from 'react-router-dom';
import TopNavigation from './TopNavigation';

export const AppLayout: React.FC = () => {
  return (
    <div className="app-canvas selection:bg-[#D2EBF9] selection:text-[#1E293B]">
      {/* Central Crisp White Ingot Workspace on Mind Bridge Ice-Blue Canvas */}
      <div className="workspace-surface">
        {/* Horizontal Top Pill Navigation */}
        <TopNavigation />

        {/* Main Routed Workspace Content */}
        <div className="dashboard-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
