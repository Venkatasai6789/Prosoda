import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, MoreVertical, Download, Trash2, ArrowRight } from 'lucide-react';
import type { AssessmentRecord } from '../../types/assessment';
import { assessmentApi } from '../../services/assessmentApi';
import StatusBadge from '../ui/StatusBadge';

interface AssessmentTableRowProps {
  record: AssessmentRecord;
  onDeleteRequest: (record: AssessmentRecord) => void;
}

export const AssessmentTableRow: React.FC<AssessmentTableRowProps> = ({
  record,
  onDeleteRequest,
}) => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const formattedAge = `${record.ageYears}y ${record.ageMonths}m`;
  const formattedDate = new Date(record.assessmentDate).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  const formattedRecordings = `${String(record.recordingCount).padStart(2, '0')} recordings`;

  const handleRowClick = () => {
    navigate(`/assessments/${record.id}`);
  };

  const handleViewAssessment = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/assessments/${record.id}`);
  };

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
  };

  const handleMenuAction = (e: React.MouseEvent, action: string) => {
    e.stopPropagation();
    setIsMenuOpen(false);

    if (action === 'view') {
      navigate(`/assessments/${record.id}`);
    } else if (action === 'download') {
      // Trigger genuine backend CSV dossier download
      const exportUrl = assessmentApi.getExportCsvUrl(record.id);
      const link = document.createElement('a');
      link.href = exportUrl;
      link.setAttribute('download', `Prosoda_${record.patientId}_${record.assessmentReference}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (action === 'delete') {
      onDeleteRequest(record);
    }
  };


  return (
    <tr
      className="assessment-table-row cursor-pointer"
      onClick={handleRowClick}
      tabIndex={0}
      role="row"
      aria-label={`Assessment record for patient ${record.patientId}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter') handleRowClick();
      }}
    >
      {/* Patient Column */}
      <td className="col-patient">
        <div className="patient-cell">
          <span className="patient-id-primary">{record.patientId}</span>
          <span className="patient-name-sub">{record.childName || '—'}</span>
        </div>
      </td>

      {/* Assessment Reference */}
      <td className="col-ref">
        <span className="reference-code">{record.assessmentReference}</span>
      </td>

      {/* Age */}
      <td className="col-age">
        <span className="age-text">{formattedAge}</span>
      </td>

      {/* Date */}
      <td className="col-date">
        <span className="date-text">{formattedDate}</span>
      </td>

      {/* Recording Count */}
      <td className="col-recordings">
        <div className="recordings-cell">
          <span className="recording-mini-wave" aria-hidden="true">
            <span className="wave-bar h-2" />
            <span className="wave-bar h-3.5" />
            <span className="wave-bar h-2.5" />
          </span>
          <span className="recordings-count-text">{formattedRecordings}</span>
        </div>
      </td>

      {/* Status Badge */}
      <td className="col-status">
        <StatusBadge status={record.status} />
      </td>

      {/* Action Column */}
      <td className="col-action" onClick={(e) => e.stopPropagation()}>
        <div className="table-actions-cell">
          <button
            type="button"
            className="btn-view-assessment"
            onClick={handleViewAssessment}
            title="View full assessment details"
            aria-label={`View assessment for ${record.patientId}`}
          >
            <span>View</span>
            <ArrowRight size={12} strokeWidth={2.2} />
          </button>

          <div className="menu-container">
            <button
              type="button"
              className="btn-more-actions"
              onClick={toggleMenu}
              title="More options"
              aria-label={`More options for ${record.patientId}`}
            >
              <MoreVertical size={14} strokeWidth={1.8} />
            </button>

            {isMenuOpen && (
              <div
                className="table-dropdown-menu"
                onClick={(e) => e.stopPropagation()}
                role="menu"
              >
                <button
                  type="button"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={(e) => handleMenuAction(e, 'view')}
                >
                  <Eye size={13} strokeWidth={2} />
                  <span>View Details</span>
                </button>
                <button
                  type="button"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={(e) => handleMenuAction(e, 'download')}
                >
                  <Download size={13} strokeWidth={2} />
                  <span>Export Dossier (CSV)</span>
                </button>
                <div className="dropdown-divider" />
                <button
                  type="button"
                  className="dropdown-item item-danger"
                  role="menuitem"
                  onClick={(e) => handleMenuAction(e, 'delete')}
                >
                  <Trash2 size={13} strokeWidth={2} />
                  <span>Delete Record</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </td>
    </tr>
  );
};

export default AssessmentTableRow;
