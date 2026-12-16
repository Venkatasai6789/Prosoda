import React, { useState } from 'react';
import { AlertCircle, Trash2, X } from 'lucide-react';
import type { AssessmentRecord } from '../../types/assessment';
import AssessmentTableRow from './AssessmentTableRow';
import AssessmentMobileCard from './AssessmentMobileCard';
import AssessmentEmptyState from './AssessmentEmptyState';
import AssessmentLoadingState from './AssessmentLoadingState';

interface AssessmentTableProps {
  records: AssessmentRecord[];
  isLoading: boolean;
  isFiltered: boolean;
  onClearFilters: () => void;
  onDeleteRecord: (id: string) => void;
}

export const AssessmentTable: React.FC<AssessmentTableProps> = ({
  records,
  isLoading,
  isFiltered,
  onClearFilters,
  onDeleteRecord,
}) => {
  const [recordToDelete, setRecordToDelete] = useState<AssessmentRecord | null>(null);

  const confirmDelete = () => {
    if (recordToDelete) {
      onDeleteRecord(recordToDelete.id);
      setRecordToDelete(null);
    }
  };

  if (isLoading) {
    return <AssessmentLoadingState />;
  }

  if (records.length === 0) {
    return (
      <AssessmentEmptyState
        type={isFiltered ? 'no_results' : 'no_records'}
        onClearFilters={onClearFilters}
      />
    );
  }

  return (
    <div className="assessment-records-container">
      {/* Desktop & Tablet Table Wrapper */}
      <div className="assessment-table-scroll-wrapper">
        <table className="assessment-data-table">
          <thead>
            <tr>
              <th className="th-patient" scope="col">Patient</th>
              <th className="th-ref" scope="col">Assessment Ref</th>
              <th className="th-age" scope="col">Age</th>
              <th className="th-date" scope="col">Assessment Date</th>
              <th className="th-recordings" scope="col">Recordings</th>
              <th className="th-status" scope="col">Status</th>
              <th className="th-action text-right" scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <AssessmentTableRow
                key={record.id}
                record={record}
                onDeleteRequest={(item) => setRecordToDelete(item)}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards Wrapper (Shown on small screens <768px via CSS) */}
      <div className="assessment-mobile-cards-list">
        {records.map((record) => (
          <AssessmentMobileCard
            key={record.id}
            record={record}
            onDeleteRequest={(item) => setRecordToDelete(item)}
          />
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      {recordToDelete && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
        >
          <div className="modal-dialog delete-dialog">
            <div className="delete-dialog-header">
              <div className="delete-icon-circle">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 id="delete-dialog-title" className="delete-dialog-title">
                  Delete Assessment Record
                </h3>
                <p className="delete-dialog-subtitle">
                  Are you sure you want to remove assessment{' '}
                  <span className="font-semibold text-slate-800">
                    {recordToDelete.assessmentReference}
                  </span>{' '}
                  for patient{' '}
                  <span className="font-semibold text-slate-800">
                    {recordToDelete.patientId}
                  </span>
                  ?
                </p>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setRecordToDelete(null)}
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <div className="delete-dialog-notice">
              <AlertCircle size={15} className="text-amber-600 shrink-0" />
              <p>
                This action unlinks all uploaded audio files and removes the staged screening reference from this workspace.
              </p>
            </div>

            <div className="delete-dialog-actions">
              <button
                type="button"
                className="btn-dialog-cancel"
                onClick={() => setRecordToDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-dialog-delete"
                onClick={confirmDelete}
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentTable;
