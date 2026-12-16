import React from 'react';
import type { PatientItem } from './types';
import PatientCard from './PatientCard';

interface PatientCardGridProps {
  patients: PatientItem[];
  onStartAssessment: (patient: PatientItem) => void;
  onViewPatient: (patient: PatientItem) => void;
}

export const PatientCardGrid: React.FC<PatientCardGridProps> = ({
  patients,
  onStartAssessment,
  onViewPatient,
}) => {
  return (
    <div className="patient-card-grid" aria-label="Pediatric patients card grid">
      {patients.map((patient) => (
        <PatientCard
          key={patient.id}
          patient={patient}
          onStartAssessment={onStartAssessment}
          onViewPatient={onViewPatient}
        />
      ))}
    </div>
  );
};

export default PatientCardGrid;
