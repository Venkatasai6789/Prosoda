import React from 'react';
import { Users, Clipboard, Clock, FileText, type LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string | LucideIcon | React.ElementType;
}

const iconMap: Record<string, LucideIcon> = {
  Users,
  Clipboard,
  ClipboardList: Clipboard,
  Clock,
  Clock3: Clock,
  FileText,
};

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon }) => {
  let RenderIcon: React.ElementType = Users;

  if (typeof icon === 'string') {
    RenderIcon = iconMap[icon] || Users;
  } else if (icon) {
    RenderIcon = icon;
  }

  return (
    <div className="metric-cell">
      <div className="metric-header">
        <span className="metric-label">{label}</span>
        <div className="metric-icon">
          <RenderIcon size={16} strokeWidth={1.8} />
        </div>
      </div>

      <div className="metric-value">{value}</div>
    </div>
  );
};

export default StatCard;
