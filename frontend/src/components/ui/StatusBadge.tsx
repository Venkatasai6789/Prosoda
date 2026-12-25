import React from 'react';

export type SupportedStatus =
  | 'Completed'
  | 'Pending'
  | 'In Review'
  | 'Flagged'
  | 'Processing'
  | 'Failed'
  | 'completed'
  | 'pending'
  | 'in_review'
  | 'flagged'
  | 'processing'
  | 'failed'
  | string;

interface StatusBadgeProps {
  status: SupportedStatus;
  className?: string;
}

const STATUS_STYLES: Record<string, { label: string; cls: string }> = {
  completed: {
    label: 'Completed',
    cls: 'bg-[#ECF5E4] text-[#167A5F] border-[#C9E4C5]',
  },
  pending: {
    label: 'Pending',
    cls: 'bg-[#EBF3FA] text-[#3A5580] border-[#CFDCEE]',
  },
  'in review': {
    label: 'In Review',
    cls: 'bg-[#E7F1FA] text-[#1E4E8C] border-[#BFD7EE]',
  },
  flagged: {
    label: 'Flagged',
    cls: 'bg-[#FBF1F3] text-[#9E3342] border-[#EAC9CF]',
  },
  processing: {
    label: 'Processing',
    cls: 'bg-[#E7F3FD] text-[#1A60A2] border-[#C6E2FA]',
  },
  failed: {
    label: 'Failed',
    cls: 'bg-[#FBF1F3] text-[#9E3342] border-[#EAC9CF]',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const normalized = status.toLowerCase().replace(/_/g, ' ');
  const config = STATUS_STYLES[normalized] ?? {
    label: status,
    cls: 'bg-[#F4F8FD] text-[#5C6F91] border-[#E2EAF4]',
  };

  return (
    <span
      className={`inline-flex items-center justify-center px-2.5 py-[3px] rounded-full text-[11px] font-semibold border whitespace-nowrap tracking-[-0.01em] ${config.cls} ${className}`}
    >
      {config.label}
    </span>
  );
};

export default StatusBadge;
