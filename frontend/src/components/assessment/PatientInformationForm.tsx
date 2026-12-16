import React from 'react';
import type { PatientInformation, FormErrors } from '../../features/assessments/assessmentTypes';
import PatientIdentitySection from './PatientIdentitySection';

interface PatientInformationFormProps {
  value: PatientInformation;
  onChange: (updates: Partial<PatientInformation>) => void;
  errors?: FormErrors;
}

export const PatientInformationForm: React.FC<PatientInformationFormProps> = (props) => {
  return <PatientIdentitySection {...props} />;
};

export default PatientInformationForm;
