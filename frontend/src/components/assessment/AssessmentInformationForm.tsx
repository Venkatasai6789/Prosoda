import React from 'react';
import type { AssessmentInformation, FormErrors } from '../../features/assessments/assessmentTypes';
import AssessmentContextSection from './AssessmentContextSection';

interface AssessmentInformationFormProps {
  value: AssessmentInformation;
  onChange: (updates: Partial<AssessmentInformation>) => void;
  errors?: FormErrors;
}

export const AssessmentInformationForm: React.FC<AssessmentInformationFormProps> = (props) => {
  return <AssessmentContextSection {...props} />;
};

export default AssessmentInformationForm;
