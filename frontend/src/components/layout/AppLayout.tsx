import React from 'react';
import { Outlet } from 'react-router-dom';
import TopNavigation from './TopNavigation';

export const AppLayout: React.FC = () => {
  return (
    <div className="app-canvas selection:bg-indigo-100 selection:text-indigo-900">
      {/* Central Pristine White Clinical Workspace */}
      <div className="workspace-surface">
        {/* Top Header Navigation */}
        <TopNavigation />

        {/* Main Routed Dashboard Content */}
        <div className="dashboard-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
