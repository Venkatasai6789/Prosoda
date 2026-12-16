import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface AssessmentMetricProps {
  label: string;
  value: number | string;
  icon?: LucideIcon;
  variant?: 'default' | 'completed' | 'pending' | 'flagged';
}

export const AssessmentMetric: React.FC<AssessmentMetricProps> = ({
  label,
  value,
  icon: Icon,
  variant = 'default',
}) => {
  return (
    <div className={`assessment-summary-metric metric-${variant}`}>
      <div className="metric-header">
        <span className="metric-label">{label}</span>
        {Icon && <Icon size={14} className="metric-icon" strokeWidth={2} />}
      </div>
      <div className="metric-value-row">
        <span className="metric-value">{value}</span>
      </div>
    </div>
  );
};

export default AssessmentMetric;
