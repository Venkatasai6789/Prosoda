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

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const normalized = status.toLowerCase().replace(/_/g, ' ');

  const getBadgeClass = (norm: string) => {
    switch (norm) {
      case 'completed':
        return 'status-badge completed';
      case 'pending':
        return 'status-badge pending';
      case 'in review':
        return 'status-badge in-review';
      case 'flagged':
        return 'status-badge flagged';
      case 'processing':
        return 'status-badge processing';
      case 'failed':
        return 'status-badge failed';
      default:
        return 'status-badge';
    }
  };

  const getDisplayLabel = (norm: string) => {
    switch (norm) {
      case 'completed':
        return 'Completed';
      case 'pending':
        return 'Pending';
      case 'in review':
        return 'In Review';
      case 'flagged':
        return 'Flagged';
      case 'processing':
        return 'Processing';
      case 'failed':
        return 'Failed';
      default:
        return status;
    }
  };

  return (
    <span className={`${getBadgeClass(normalized)} ${className}`}>
      {getDisplayLabel(normalized)}
    </span>
  );
};

export default StatusBadge;

