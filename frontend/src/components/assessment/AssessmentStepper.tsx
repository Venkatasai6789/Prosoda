import React from 'react';
import { Check } from 'lucide-react';

interface AssessmentStepperProps {
  currentStep?: number; // 1: Patient & Context | 2: Recordings | 3: Review
}

interface StepItem {
  number: number;
  code: string;
  title: string;
}

const steps: StepItem[] = [
  { number: 1, code: '01', title: 'Patient & Context' },
  { number: 2, code: '02', title: 'Recordings' },
  { number: 3, code: '03', title: 'Review' },
];

export const AssessmentStepper: React.FC<AssessmentStepperProps> = ({ currentStep = 1 }) => {
  return (
    <nav className="assessment-stepper-container" aria-label="Assessment Workflow Progress">
      <ol className="assessment-stepper-list">
        {steps.map((step, idx) => {
          const isActive = currentStep === step.number;
          const isCompleted = currentStep > step.number;

          return (
            <React.Fragment key={step.number}>
              <li
                className={`stepper-item ${isActive ? 'active' : ''} ${
                  isCompleted ? 'completed' : ''
                }`}
                aria-current={isActive ? 'step' : undefined}
              >
                <div className="stepper-circle">
                  {isCompleted ? (
                    <Check size={12} strokeWidth={2.8} />
                  ) : (
                    <span>{step.code}</span>
                  )}
                </div>
                <span className="stepper-label">{step.title}</span>
              </li>

              {idx < steps.length - 1 && (
                <div
                  className={`stepper-line ${
                    currentStep > step.number ? 'line-completed' : currentStep === step.number ? 'line-active' : ''
                  }`}
                  aria-hidden="true"
                />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};

export default AssessmentStepper;
