import React from 'react';
import type { PatientItem } from './types';
import PatientTableRow from './PatientTableRow';

interface PatientTableProps {
  patients: PatientItem[];
  onStartAssessment: (patient: PatientItem) => void;
  onViewPatient: (patient: PatientItem) => void;
}

export const PatientTable: React.FC<PatientTableProps> = ({
  patients,
  onStartAssessment,
  onViewPatient,
}) => {
  return (
    <div className="patients-table-wrapper">
      <table className="patients-data-table" aria-label="Registered pediatric patients directory table">
        <thead>
          <tr>
            <th className="patients-th-patient" scope="col">Patient</th>
            <th className="patients-th-id" scope="col">Patient ID</th>
            <th className="patients-th-age" scope="col">Age & Stage</th>
            <th className="patients-th-baseline" scope="col">Acoustic Baseline</th>
            <th className="patients-th-date" scope="col">Registration Date</th>
            <th className="patients-th-action" scope="col">Action</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => (
            <PatientTableRow
              key={patient.id}
              patient={patient}
              onStartAssessment={onStartAssessment}
              onViewPatient={onViewPatient}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PatientTable;
