import React from 'react';

interface TabItem {
  id: string;
  label: string;
  count?: number;
}

interface AssessmentStatusTabsProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
  counts?: Record<string, number>;
}

export const AssessmentStatusTabs: React.FC<AssessmentStatusTabsProps> = ({
  activeTab,
  onTabChange,
  counts = {},
}) => {
  const tabs: TabItem[] = [
    { id: 'all', label: 'All Assessments', count: counts['all'] },
    { id: 'completed', label: 'Completed', count: counts['completed'] },
    { id: 'pending', label: 'Pending', count: counts['pending'] },
    { id: 'in_review', label: 'In Review', count: counts['in_review'] },
    { id: 'flagged', label: 'Flagged', count: counts['flagged'] },
  ];

  return (
    <nav className="assessment-status-tabs" aria-label="Filter assessments by status">
      <div className="status-tabs-list" role="tablist">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              className={`status-tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
            >
              <span className="tab-label">{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className={`tab-count-badge ${isActive ? 'badge-active' : ''}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default AssessmentStatusTabs;
